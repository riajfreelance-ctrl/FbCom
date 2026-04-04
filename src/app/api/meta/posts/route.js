import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase/admin';
import { FIRESTORE_SCHEMA } from '@/lib/firebase/schema';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const uid = searchParams.get('uid');

    if (!uid) {
      return NextResponse.json({ error: 'Missing UID' }, { status: 400 });
    }

    const userRef = db.collection(FIRESTORE_SCHEMA.USERS).doc(uid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userData = userDoc.data();
    const { meta_access_token, meta_page_id } = userData;

    if (!meta_access_token || !meta_page_id) {
       return NextResponse.json({ error: 'Meta account not connected' }, { status: 400 });
    }

    const API_VERSION = 'v20.0';
    const GRAPH_URL = `https://graph.facebook.com/${API_VERSION}`;

    // Fetch Page Feed (Posts)
    // We fetch id, message, created_time, and full_picture to show in the UI
    const response = await fetch(
      `${GRAPH_URL}/${meta_page_id}/feed?fields=id,message,created_time,full_picture&access_token=${meta_access_token}&limit=10`
    );

    const data = await response.json();

    if (data.error) {
      console.error('[META API ERROR] Fetching posts:', data.error);
      return NextResponse.json({ error: data.error.message }, { status: 500 });
    }

    return NextResponse.json({ posts: data.data || [] });

  } catch (error) {
    console.error('[POSTS API] Critical Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
