/**
 * Firestore NoSQL Schema Architecture Documentation
 * 
 * This file serves as a reference for the database structure.
 * 
 * Collection: users (Brand Owners)
 * - Document ID: uid (from Firebase Auth)
 * - Fields:
 *   - email: string
 *   - subscription_status: 'active' | 'inactive'
 *   - meta_page_id: string (Connected FB Page ID)
 *   - meta_access_token: string (Encrypted)
 *   - token_expiry_date: Timestamp
 *   - createdAt: Timestamp
 *   - updatedAt: Timestamp
 * 
 * Collection: auto_rules (The Bot Logic)
 * - Document ID: rule_id (auto-generated)
 * - Fields:
 *   - page_id: string (Reference to FB Page ID)
 *   - trigger_words: string[] (Keywords to match)
 *   - public_replies: string[] (Spintax/Randomized responses)
 *   - private_message_template: string (Template for DM)
 *   - is_active: boolean
 *   - createdAt: Timestamp
 *   - updatedAt: Timestamp
 * 
 * Collection: processed_webhooks (Idempotency Lock)
 * - Document ID: webhook_id (Facebook's Unique ID)
 * - Fields:
 *   - processed_at: Timestamp (To prevent infinite loops)
 * 
 * Collection: chat_metrics
 * - Document ID: page_id
 * - Fields:
 *   - total_automated_replies: number
 *   - last_24h_count: number
 *   - lastResetAt: Timestamp
 * Collection: learned_data (AI-Free Memory)
 * - Document ID: memory_id (auto-generated)
 * - Fields:
 *   - uid: string (Owner of the memory)
 *   - keywords: string[] (The trigger array)
 *   - public_reply: string (Template)
 *   - private_reply: string (Template for DM)
 *   - page_id: string (Optional - tied to specific FB page)
 *   - createdAt: Timestamp
 */

export const FIRESTORE_SCHEMA = {
  USERS: 'users',
  AUTO_RULES: 'auto_rules',
  PROCESSED_WEBHOOKS: 'processed_webhooks',
  CHAT_METRICS: 'chat_metrics',
  AUTOMATION_HISTORY: 'automation_history',
  LEARNED_DATA: 'learned_data',
  PAGE_CONNECTIONS: 'page_connections',
};
