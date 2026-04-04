import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase/admin';
import { FIRESTORE_SCHEMA } from '@/lib/firebase/schema';
import { verifyMetaSignature } from '@/lib/utils/security';

export const dynamic = 'force-dynamic';

/**
 * [WEBHOOK LAYER 1] - Meta Webhook Gateway
 * Handles GET (Verification) and POST (Event Reception)
 */

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === process.env.META_VERIFY_TOKEN) {
    console.log('[WEBHOOK LAYER 1] Verification Successful');
    return new Response(challenge, { status: 200 });
  }

  console.error('[WEBHOOK LAYER 1] Verification Failed');
  return new Response('Forbidden', { status: 403 });
}

export async function POST(request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-hub-signature-256');
    const appSecret = process.env.META_APP_SECRET;

    if (appSecret) {
      const isValid = verifyMetaSignature(rawBody, signature, appSecret);
      if (!isValid) return new Response('Unauthorized', { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    console.log('[WEBHOOK LAYER 1] Received Webhook Payload.');

    // Instant ACK for Meta
    const response = NextResponse.json({ status: 'ACKNOWLEDGED' });

    processWebhookBackgroundTask(payload).catch((err) => {
      console.error('[WEBHOOK LAYER 1] Background Processing Error:', err);
    });

    return response;
  } catch (error) {
    console.error('[WEBHOOK LAYER 1] Critical Error POST:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * Enhanced Background Processor (Supporting Feed & Messaging)
 */
async function processWebhookBackgroundTask(payload) {
  try {
    if (!payload.entry?.[0]) return;

    const entry = payload.entry[0];
    const pageId = entry.id;

    // --- INTEGRATION: ENGINE LAYER 2/3 ---
    const { 
      validatePayload, 
      checkTokenValidity, 
      generateReply, 
      executeMetaReplies, 
      executeMetaDirectMessages, 
      logShadowAudit 
    } = await import('@/lib/services/messageProcessor');

    // 1. Check for MESSAGING (DMs)
    if (entry.messaging?.[0]) {
      const messageEvent = entry.messaging[0];
      const senderId = messageEvent.sender?.id;
      const messageText = messageEvent.message?.text;

      if (!messageText || senderId === pageId) return;

      console.log(`[WEBHOOK LAYER 1] Processing DM from ${senderId} to Page ${pageId}`);

      // Idempotency Lock (Messaging)
      const messageId = messageEvent.message.mid;
      const lockRef = db.collection(FIRESTORE_SCHEMA.PROCESSED_WEBHOOKS).doc(messageId);
      const lockDoc = await lockRef.get();
      if (lockDoc.exists) return;
      await lockRef.set({ processed_at: new Date(), type: 'messaging' });

      // Tenant Routing
      const ownerUid = await resolveOwnerUid(pageId);
      if (!ownerUid) return;

      // Rule Engine (Indigo Logic)
      const match = await matchRules(ownerUid, messageText);
      
      if (match) {
        const accessToken = await checkTokenValidity(pageId);
        if (!accessToken) return;

        const replyText = generateReply(null, { public_replies: [match.memory.private_reply || match.memory.public_reply] });

        await executeMetaDirectMessages(
          pageId,
          senderId,
          accessToken,
          replyText,
          { uid: ownerUid, original_message: messageText, matched_keywords: match.matchedKeywords }
        );
      }
      return;
    }

    // 2. Check for FEED (Comments)
    if (entry.changes?.[0]) {
      const change = entry.changes[0];
      const value = change.value;

      if (change.field !== 'feed' || value.item !== 'comment' || value.verb !== 'add') return;
      if (!value.message || value.from?.id === pageId) return;

      const commentId = value.comment_id;
      console.log(`[WEBHOOK LAYER 1] Processing Comment: ${commentId}`);

      // Idempotency Lock
      const lockRef = db.collection(FIRESTORE_SCHEMA.PROCESSED_WEBHOOKS).doc(commentId);
      const lockDoc = await lockRef.get();
      if (lockDoc.exists) return;
      await lockRef.set({ processed_at: new Date(), type: 'feed' });

      // Tenant Routing
      const ownerUid = await resolveOwnerUid(pageId);
      if (!ownerUid) return;

      const accessToken = await checkTokenValidity(pageId);
      if (!accessToken) return;

      const match = await matchRules(ownerUid, value.message, value.post_id);
      
      if (match) {
        const publicReply = generateReply(value.from?.name, { public_replies: [match.memory.public_reply] });
        const privateReply = match.memory.private_reply;

        await executeMetaReplies(
          pageId,
          commentId,
          value.from?.id,
          accessToken,
          publicReply,
          privateReply,
          { uid: ownerUid, original_comment: value.message, matched_keywords: match.matchedKeywords }
        );
      } else {
        await logShadowAudit(commentId, { uid: ownerUid, page_id: pageId, original_comment: value.message, status: 'SKIPPED_LOW_SCORE' });
      }
    }

  } catch (error) {
    console.error('[WEBHOOK LAYER 1] Critical Error Background Task:', error);
  }
}

/**
 * Utility: Resolve Owner UID from Page ID
 */
async function resolveOwnerUid(pageId) {
  const userSnapshot = await db.collection(FIRESTORE_SCHEMA.USERS)
    .where('meta_page_id', '==', pageId)
    .limit(1)
    .get();

  if (userSnapshot.empty) return null;
  return userSnapshot.docs[0].id;
}

/**
 * Utility: Match Rules via Shadow Learning Logic
 */
async function matchRules(uid, messageText, postId = null) {
  const userMessage = messageText.toLowerCase();
  const memoriesRef = db.collection(FIRESTORE_SCHEMA.LEARNED_DATA);
  const snapshot = await memoriesRef.where('uid', '==', uid).get();

  if (snapshot.empty) return null;

  const allMemories = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  
  // Post-specific vs Global rule prioritization
  const candidates = postId 
    ? allMemories.filter(m => m.post_id === postId) 
    : [];
  
  const rules = candidates.length > 0 ? candidates : allMemories.filter(m => !m.post_id);

  let bestMatch = null;
  let maxConfidence = 0;

  for (const memory of rules) {
    const keywords = memory.keywords || [];
    const matched = keywords.filter(w => userMessage.includes(w.toLowerCase()));
    const confidence = keywords.length > 0 ? (matched.length / keywords.length) : 0;

    if (matched.length > 0 && confidence > maxConfidence) {
      maxConfidence = confidence;
      bestMatch = { memory, matchedKeywords: matched };
    }
  }

  return bestMatch;
}
