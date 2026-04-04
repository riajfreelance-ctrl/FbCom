import { db, admin } from '@/lib/firebase/admin';
import { FIRESTORE_SCHEMA } from '@/lib/firebase/schema';

const FieldValue = admin.firestore.FieldValue;

/**
 * [ENGINE LAYER 2/3] - Brain Matrix & Meta Execution
 */

const badWords = ['scam', 'fake', 'hate', 'spam', 'fraud']; // Expandable list

/**
 * Step 2.1: Mirror & Troll Guard + Sentiment Scanner
 * Validates payload (comment or message)
 */
export function validatePayload(value, pageId) {
  const senderId = value.from?.id || value.sender?.id;
  const message = (value.message?.text || value.message || '').toLowerCase();

  // Bot Loop Prevention
  if (senderId === pageId) {
    console.warn('[ENGINE LAYER 2/3] Loop Guard: Sender is the Page itself. Aborting.');
    return { valid: false, reason: 'bot_loop' };
  }

  // Sentiment Scanner
  const containsBadWords = badWords.some(word => message.includes(word));
  if (containsBadWords) {
    console.warn(`[ENGINE LAYER 2/3] Sentiment Guard: Bad word detected in message: "${message}". Aborting.`);
    return { valid: false, reason: 'bad_sentiment' };
  }

  return { valid: true };
}

/**
 * Step 2.2: Token Validity Check
 */
export async function checkTokenValidity(pageId) {
  try {
    const usersRef = db.collection(FIRESTORE_SCHEMA.USERS);
    const userSnapshot = await usersRef.where('meta_page_id', '==', pageId).limit(1).get();

    if (userSnapshot.empty) {
      console.error(`[ENGINE LAYER 2/3] Token Enforcer: No user found for pageId: ${pageId}`);
      return null;
    }

    const userData = userSnapshot.docs[0].data();
    const expiryDate = userData.token_expiry_date?.toDate();

    if (expiryDate && expiryDate < new Date()) {
      console.warn(`[ENGINE LAYER 2/3] Token Enforcer: Access token EXPIRED for pageId: ${pageId}`);
      return null;
    }

    return userData.meta_access_token;
  } catch (error) {
    console.error('[ENGINE LAYER 2/3] Error checking token validity:', error);
    return null;
  }
}

/**
 * Step 3.1: Spintax Generator
 */
export function generateReply(fullName, rule) {
  const firstName = fullName?.split(' ')[0] || 'there';
  const replies = rule.public_replies || [];
  
  if (replies.length === 0) return `Hi ${firstName}! Thanks for reaching out.`;

  const randomReply = replies[Math.floor(Math.random() * replies.length)];
  
  return randomReply.replace(/\{\{name\}\}/g, firstName);
}

/**
 * Step 3.2: Meta Comment Execution (Public + Private)
 */
export async function executeMetaReplies(pageId, commentId, senderId, accessToken, publicMessage, privateMessage, auditData = {}) {
  const historyRef = db.collection(FIRESTORE_SCHEMA.AUTOMATION_HISTORY).doc(commentId);
  const metricsRef = db.collection(FIRESTORE_SCHEMA.CHAT_METRICS).doc(pageId);

  let status = 'SUCCESS';
  let errorDetails = null;

  try {
    console.log(`[ENGINE LAYER 2/3] Preparing execution for comment ${commentId}...`);
    const delay = Math.floor(Math.random() * (2000) + 3000);
    await new Promise(resolve => setTimeout(resolve, delay));
    
    const API_VERSION = 'v20.0';
    const BASE_URL = `https://graph.facebook.com/${API_VERSION}`;

    // 1. Private Reply
    let privateSent = false;
    if (privateMessage) {
      const privateResponse = await fetch(`${BASE_URL}/${commentId}/private_replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: { text: privateMessage },
          access_token: accessToken
        })
      });
      const privateResult = await privateResponse.json();
      if (privateResult.error) {
        console.error('[ENGINE LAYER 2/3] Meta API Error (Private):', privateResult.error);
        status = 'PARTIAL_FAILURE';
        errorDetails = privateResult.error;
      } else {
        privateSent = true;
      }
    }

    // 2. Public Reply
    let publicSent = false;
    const publicResponse = await fetch(`${BASE_URL}/${commentId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: publicMessage,
        access_token: accessToken
      })
    });
    const publicResult = await publicResponse.json();
    if (publicResult.error) {
      console.error('[ENGINE LAYER 2/3] Meta API Error (Public):', publicResult.error);
      status = status === 'SUCCESS' ? 'FAILURE' : status;
      errorDetails = errorDetails || publicResult.error;
    } else {
      publicSent = true;
    }

    if (publicSent || privateSent) {
      await metricsRef.set({
        total_automated_replies: FieldValue.increment(1),
        last_automated_at: FieldValue.serverTimestamp(),
        page_id: pageId
      }, { merge: true });
    }

    await historyRef.set({
      uid: auditData.uid,
      page_id: pageId,
      comment_id: commentId,
      sender_id: senderId,
      public_message: publicMessage,
      private_message: privateMessage,
      status: status,
      error_details: errorDetails,
      executed_at: FieldValue.serverTimestamp(),
      delay_ms: delay,
      original_comment: auditData.original_comment || null,
      matched_keywords: auditData.matched_keywords || [],
      confidence_score: auditData.confidence_score || 0,
    });

  } catch (error) {
    console.error('[ENGINE LAYER 2/3] Critical Error in executeMetaReplies:', error);
    await historyRef.set({ uid: auditData.uid, page_id: pageId, comment_id: commentId, status: 'CRITICAL_ERROR', error_details: error.message, executed_at: FieldValue.serverTimestamp() }, { merge: true });
  }
}

/**
 * NEW: Direct Message (DM) Execution via Meta Send API
 */
export async function executeMetaDirectMessages(pageId, senderId, accessToken, messageText, auditData = {}) {
  const historyId = `dm_${Date.now()}_${senderId}`;
  const historyRef = db.collection(FIRESTORE_SCHEMA.AUTOMATION_HISTORY).doc(historyId);
  const metricsRef = db.collection(FIRESTORE_SCHEMA.CHAT_METRICS).doc(pageId);

  try {
    console.log(`[ENGINE LAYER 2/3] Preparing Direct Message for sender ${senderId}...`);
    const delay = Math.floor(Math.random() * (1000) + 2000); // 2-3 sec delay
    await new Promise(resolve => setTimeout(resolve, delay));
    
    const API_VERSION = 'v20.0';
    const API_URL = `https://graph.facebook.com/${API_VERSION}/me/messages?access_token=${accessToken}`;

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipient: { id: senderId },
        message: { text: messageText }
      })
    });

    const result = await response.json();
    if (result.error) {
      console.error('[ENGINE LAYER 2/3] Meta API Error (DM):', result.error);
      await historyRef.set({ ...auditData, status: 'FAILURE', error_details: result.error, executed_at: FieldValue.serverTimestamp() });
    } else {
      await metricsRef.set({ total_dm_automated: FieldValue.increment(1), last_automated_at: FieldValue.serverTimestamp() }, { merge: true });
      await historyRef.set({
        ...auditData,
        sender_id: senderId,
        dm_message: messageText,
        status: 'SUCCESS',
        executed_at: FieldValue.serverTimestamp(),
        message_id: result.message_id
      });
      console.log(`[ENGINE LAYER 2/3] DM Success: ${result.message_id}`);
    }

  } catch (error) {
    console.error('[ENGINE LAYER 2/3] Critical Error in DM execute:', error);
  }
}

/**
 * Step 4: Audit logger
 */
export async function logShadowAudit(id, auditData) {
  try {
    const historyRef = db.collection(FIRESTORE_SCHEMA.AUTOMATION_HISTORY).doc(id);
    await historyRef.set({
      ...auditData,
      id: id,
      executed_at: FieldValue.serverTimestamp(),
    }, { merge: true });
  } catch (error) {
    console.error('[ENGINE LAYER 4] Error logging shadow audit:', error);
  }
}
