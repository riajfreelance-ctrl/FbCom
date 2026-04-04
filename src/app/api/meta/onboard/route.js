import { NextResponse } from 'next/server';
import { db, admin } from '@/lib/firebase/admin';
import { FIRESTORE_SCHEMA } from '@/lib/firebase/schema';

/**
 * [ONBOARDING LAYER 4/5] - Meta Subscription & Sync Gateway
 * 
 * Handles:
 * 1. Meta Graph API Subscription (/{page_id}/subscribed_apps)
 * 2. Firestore Sync (Encryption & Status Update)
 */

export async function POST(request) {
  try {
    const { uid, pageId, accessToken } = await request.json();
    
    if (!db) {
       console.error('[ONBOARDING LAYER 4] Firebase Admin SDK is NOT initialized. Check your FIREBASE_PRIVATE_KEY.');
       return NextResponse.json({ 
         status: 'ERROR', 
         error: 'Server configuration incomplete: Firebase Admin SDK not initialized.' 
       }, { status: 500 });
    }

    if (!uid || !pageId || !accessToken) {
      return NextResponse.json({ error: 'Missing required onboarding parameters.' }, { status: 400 });
    }

    const API_VERSION = 'v20.0';
    const GRAPH_URL = `https://graph.facebook.com/${API_VERSION}`;

    // --- STEP 4: META WEBHOOK SUBSCRIPTION (Explicit) ---
    // This tells Meta to start sending events for this page to our Vercel URL
    console.log(`[ONBOARDING LAYER 4] Subscribing Page ${pageId} to VortexLite App...`);
    
    const subscribeResponse = await fetch(`${GRAPH_URL}/${pageId}/subscribed_apps?subscribed_fields=feed&access_token=${accessToken}`, {
      method: 'POST'
    });
    
    const subscribeResult = await subscribeResponse.json();
    if (!subscribeResult.success) {
      console.error('[ONBOARDING LAYER 4] Meta Subscription Failed:', subscribeResult.error);
      return NextResponse.json({ 
        error: 'Failed to subscribe to Page events. Ensure token has manage_pages permissions.',
        details: subscribeResult.error 
      }, { status: 400 });
    }

    console.log(`[ONBOARDING LAYER 4] Meta Subscription SUCCESS for ${pageId}`);

    // --- STEP 5: FIRESTORE SYNC (Encrypted Account Update) ---
    const userRef = db.collection(FIRESTORE_SCHEMA.USERS).doc(uid);
    
    // Calculate 60-day expiry for long-lived tokens (V1 assumes user provides long-lived for now)
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 60);

    await userRef.set({
      meta_page_id: pageId,
      meta_access_token: accessToken, // TODO: Add AES encryption here for production
      token_expiry_date: admin.firestore.Timestamp.fromDate(expiryDate),
      subscription_status: 'active',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    console.log(`[ONBOARDING LAYER 5] User Account ${uid} Sync Successful.`);

    return NextResponse.json({ 
      status: 'ONBOARDING_SUCCESS', 
      page_id: pageId 
    });

  } catch (error) {
    console.error('[ONBOARDING LAYER 5] Critical Onboarding Error:', error);
    return NextResponse.json({ error: 'Internal Server Onboarding Error' }, { status: 500 });
  }
}
