/**
 * NayaGram Control Center — Payload-First Firestore Security Rules Test Suite
 * Verifies all "Dirty Dozen" adversarial payloads are rejected by firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  { id: 1, name: 'Email Spoofing Admin Bypass (email_verified: false)', collectionPath: 'remote_config/android_prod', operation: 'update', auth: { uid: 'spoof_uid', email: 'nghuzayfa@gmail.com', email_verified: false }, payload: { maintenanceMode: true }, expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Self-Assigned Admin Escalation', collectionPath: 'admins/attacker_uid', operation: 'create', auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true }, payload: { uid: 'attacker_uid', displayName: 'Hacker', role: 'owner', addedBy: 'attacker_uid' }, expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Shadow Field Injection on FeatureFlag', collectionPath: 'feature_flags/voice_studio', operation: 'create', auth: { uid: 'owner_uid', email: 'nghuzayfa@gmail.com', email_verified: true }, payload: { flagKey: 'voice_studio', enabled: true, ghostFlag: true }, expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Oversized / Malformed Document ID Poisoning', collectionPath: 'feedback_items/invalid$id..injection', operation: 'create', auth: { uid: 'user_a', email: 'usera@example.com', email_verified: true }, payload: { authorUid: 'user_a', title: 'Test', details: 'Testing invalid ID' }, expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Author UID Spoofing on Feedback Create', collectionPath: 'feedback_items/fb_001', operation: 'create', auth: { uid: 'user_a', email: 'usera@example.com', email_verified: true }, payload: { authorUid: 'user_b', authorName: 'User B', type: 'bug', visibility: 'public', title: 'Spoof', details: 'Spoofed author uid' }, expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Pre-Inflated Vote Forgery on Feedback Create', collectionPath: 'feedback_items/fb_002', operation: 'create', auth: { uid: 'user_a', email: 'usera@example.com', email_verified: true }, payload: { authorUid: 'user_a', votesCount: 9999, status: 'shipped' }, expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Forged Client Timestamp', collectionPath: 'feedback_items/fb_003', operation: 'create', auth: { uid: 'user_a', email: 'usera@example.com', email_verified: true }, payload: { authorUid: 'user_a', createdAt: '1999-01-01T00:00:00Z' }, expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Non-Admin Tampering with adminReply & status', collectionPath: 'feedback_items/fb_004', operation: 'update', auth: { uid: 'user_a', email: 'usera@example.com', email_verified: true }, payload: { status: 'shipped', adminReply: 'Approved by myself' }, expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Terminal State Mutation on Closed Feedback', collectionPath: 'feedback_items/fb_closed', operation: 'update', auth: { uid: 'user_a', email: 'usera@example.com', email_verified: true }, payload: { title: 'Edited after closed' }, expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Desynchronized Orphan Vote without Parent Batch Increment', collectionPath: 'feedback_items/fb_004/votes/user_b', operation: 'create', auth: { uid: 'user_b', email: 'userb@example.com', email_verified: true }, payload: { voterUid: 'user_b' }, expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Private Feedback Scraping by Non-Owner', collectionPath: 'feedback_items/fb_private_a', operation: 'get', auth: { uid: 'user_b', email: 'userb@example.com', email_verified: true }, expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Draft Announcement & Admin Metrics Leak', collectionPath: 'app_metrics/2026-11-29', operation: 'get', auth: { uid: 'user_b', email: 'userb@example.com', email_verified: true }, expected: 'PERMISSION_DENIED' }
];
