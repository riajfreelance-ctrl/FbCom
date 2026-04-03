import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase/admin';
import { FIRESTORE_SCHEMA } from '@/lib/firebase/schema';
import { verifyMetaSignature } from '@/lib/utils/security';

export const dynamic = 'force-dynamic';

/**
 * [WEBHOOK LAYER 1] - Meta Webhook Gateway
 * Handles GET (Verification) and POST (Event Reception)
 */

// Step 1.1: Verification (GET)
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

// Step 1.2: POST (Instant ACK & Background Processing)
export async function POST(request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-hub-signature-256');
    const appSecret = process.env.META_APP_SECRET;

    // Optional Security Layer 0 (Bypass if secret is not set, but log it)
    if (appSecret) {
      const isValid = verifyMetaSignature(rawBody, signature, appSecret);
      if (!isValid) {
        console.error('[WEBHOOK LAYER 0] Signature Verification FAILED.');
        return new Response('Unauthorized', { status: 401 });
      }
      console.log('[WEBHOOK LAYER 0] Signature Verified.');
    } else {
      console.warn('[WEBHOOK LAYER 0] Warning: META_APP_SECRET is not set. Skipping signature verification.');
    }

    const payload = JSON.parse(rawBody);
    console.log('[WEBHOOK LAYER 1] Received Webhook payload structure validated.');

    // Instant ACK: Meta needs a 200 OK fast!
    const response = NextResponse.json({ status: 'ACKNOWLEDGED' });

    // Step 1.2: Background Pass (Fire and Forget)
    // We do NOT await this to prevent Vercel 10s timeouts
    processWebhookBackgroundTask(payload).catch((err) => {
      console.error('[WEBHOOK LAYER 1] Background Processing Error:', err);
    });

    return response;
  } catch (error) {
    console.error('[WEBHOOK LAYER 1] Critical Error in POST:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * Background processor for Layer 1 logic
 */
async function processWebhookBackgroundTask(payload) {
  try {
    // Validate Structure
    if (!payload.entry?.[0]?.changes?.[0]) {
      console.log('[WEBHOOK LAYER 1] Trash Filter: Invalid payload structure');
      return;
    }

    const change = payload.entry[0].changes[0];
    const value = change.value;
    const pageId = payload.entry[0].id;

    // Step 1.3: Trash Filter
    // We only care about feed (comments) and must have a message
    if (change.field !== 'feed' || value.item !== 'comment' || value.verb !== 'add') {
      console.log('[WEBHOOK LAYER 1] Trash Filter: Ignoring non-comment or non-add event');
      return;
    }

    if (!value.message) {
      console.log('[WEBHOOK LAYER 1] Trash Filter: Message is undefined (Sticker/GIF/Reaction)');
      return;
    }

    const commentId = value.comment_id;
    console.log(`[WEBHOOK LAYER 1] Processing Comment: ${commentId} from Page: ${pageId}`);

    // Step 1.4: Idempotency Lock
    const lockRef = db.collection(FIRESTORE_SCHEMA.PROCESSED_WEBHOOKS).doc(commentId);
    const lockDoc = await lockRef.get();

    if (lockDoc.exists) {
      console.warn(`[WEBHOOK LAYER 1] Idempotency Lock ACTIVE: Comment ${commentId} already processed. Aborting.`);
      return;
    }

    // Immediately lock it
    await lockRef.set({
      processed_at: new Date(),
      page_id: pageId,
      sender_id: value.from.id,
      post_id: value.post_id
    });
    console.log(`[WEBHOOK LAYER 1] Idempotency Lock SECURED: Comment ${commentId}`);

    // Step 1.5: Tenant Routing (Resolve Owner UID)
    const userSnapshot = await db.collection(FIRESTORE_SCHEMA.USERS)
      .where('meta_page_id', '==', pageId)
      .limit(1)
      .get();

    if (userSnapshot.empty) {
      console.log(`[WEBHOOK LAYER 1] Tenant Routing: No user found for page ${pageId}`);
      return;
    }
    const ownerUid = userSnapshot.docs[0].id;

    // Fetch Shadow Learning Data (AI-Free Memory)
    // Query strategy: Fetch all rules for this user. We'll filter in-memory for post-specific vs global.
    const learnedRef = db.collection(FIRESTORE_SCHEMA.LEARNED_DATA);
    const memorySnapshot = await learnedRef
      .where('uid', '==', ownerUid)
      .get();

    if (memorySnapshot.empty) {
      console.log(`[WEBHOOK LAYER 1] Memory Gate: No learned data found for user ${ownerUid}`);
      return;
    }

    const allMemories = memorySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    // Separate post-specific and global rules
    const postSpecificRules = allMemories.filter(m => m.post_id === value.post_id);
    const globalRules = allMemories.filter(m => !m.post_id);

    const rulesToSearch = postSpecificRules.length > 0 ? postSpecificRules : globalRules;
    console.log(`[WEBHOOK LAYER 1] Memory Gate: Searching ${rulesToSearch.length} ${postSpecificRules.length > 0 ? 'POST-SPECIFIC' : 'GLOBAL'} rules.`);

    // --- INTEGRATION: ENGINE LAYER 2/3 ---
    const { validatePayload, checkTokenValidity, generateReply, executeMetaReplies, logShadowAudit } = await import('@/lib/services/messageProcessor');

    // Audit Metadata Template
    const baseAudit = {
      uid: ownerUid,
      page_id: pageId,
      original_comment: value.message,
      sender_id: value.from?.id,
    };

    // Step 2.1: Mirror & Troll Guard
    const validation = validatePayload(value, pageId);
    if (!validation.valid) {
      console.warn(`[ENGINE LAYER 2/3] Validation Failed: ${validation.reason}`);
      await logShadowAudit(commentId, { ...baseAudit, status: 'SKIPPED_TROLL_GUARD', reason: validation.reason });
      return;
    }

    // Step 2.2: Time Window Enforcer (Token Check)
    const accessToken = await checkTokenValidity(pageId);
    if (!accessToken) {
      console.error('[ENGINE LAYER 2/3] Invalid or Expired Token. Aborting Execution.');
      await logShadowAudit(commentId, { ...baseAudit, status: 'FAILED_API_ERROR', error_details: 'Expired Token' });
      return;
    }

    // Rule Matching & Execution (Shadow Learning Logic)
    const userMessage = value.message.toLowerCase();
    let bestMatch = null;
    let maxConfidence = 0;
    
    for (const memory of rulesToSearch) {
      const keywords = memory.keywords || [];
      
      // Math-Based Shadow Learning: Confidence = (Matched / Total Memory Keywords)
      const matchedKeywords = keywords.filter(word => userMessage.includes(word.toLowerCase()));
      const confidence = keywords.length > 0 ? (matchedKeywords.length / keywords.length) : 0;

      if (matchedKeywords.length > 0 && confidence > maxConfidence) {
        maxConfidence = confidence;
        bestMatch = {
          id: memory.id,
          memory,
          matchedKeywords
        };
      }
    }

    // Threshold Gate (Optional, currently 0% as it's binary include)
    if (bestMatch && maxConfidence > 0) {
      console.log(`[ENGINE LAYER 2/3] Shadow Match Found: ${bestMatch.id} with ${Math.round(maxConfidence * 100)}% confidence`);

      const publicReply = generateReply(value.from?.name || 'Customer', { public_replies: [bestMatch.memory.public_reply] });
      const privateReply = bestMatch.memory.private_reply || 'Check your inbox for details!';

      await executeMetaReplies(
        pageId,
        commentId,
        value.from?.id,
        accessToken,
        publicReply,
        privateReply,
        {
          uid: ownerUid,
          original_comment: value.message,
          matched_keywords: bestMatch.matchedKeywords,
          confidence_score: Math.round(maxConfidence * 100)
        }
      );
    } else {
      console.log(`[ENGINE LAYER 2/3] Memory Gate: No match found for user ${ownerUid}`);
      await logShadowAudit(commentId, { ...baseAudit, status: 'SKIPPED_LOW_SCORE', confidence_score: 0 });
    }

  } catch (error) {
    console.error('[WEBHOOK LAYER 1] Error in background task:', error);
  }
}
