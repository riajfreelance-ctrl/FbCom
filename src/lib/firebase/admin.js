import * as admin from 'firebase-admin';

/**
 * Initializes the Firebase Admin SDK.
 * Uses environment variables for security.
 * Expected ENV:
 * FIREBASE_PROJECT_ID
 * FIREBASE_CLIENT_EMAIL
 * FIREBASE_PRIVATE_KEY
 */

const isConfigured = 
  process.env.FIREBASE_PROJECT_ID && 
  process.env.FIREBASE_CLIENT_EMAIL && 
  process.env.FIREBASE_PRIVATE_KEY && 
  process.env.FIREBASE_PRIVATE_KEY !== "REPLACE_WITH_NEW_PRIVATE_KEY";

if (!admin.apps.length) {
  if (isConfigured) {
    try {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
      });
      console.log('VortexLite: Firebase Admin Initialized Successfully');
    } catch (error) {
      console.error('VortexLite: Critical Firebase Admin Initialization Error:', error.stack);
    }
  } else {
    console.warn('VortexLite [WARNING]: Firebase Admin SDK is NOT initialized due to missing or placeholder environment variables (FIREBASE_PRIVATE_KEY). Server-side operations may be limited.');
  }
}

// Fallback to avoid null pointer errors in other files, though they should check status
const db = admin.apps.length ? admin.firestore() : null;
const auth = admin.apps.length ? admin.auth() : null;

export { db, auth, admin, isConfigured };
