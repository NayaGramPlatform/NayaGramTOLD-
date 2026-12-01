# NayaGram Control Center — Firestore Security Specification

## 1. Data Invariants
1. **Strict Admin Governance:** Only the verified owner (`nghuzayfa@gmail.com` with `email_verified == true`) or verified users registered in `/admins/{uid}` may mutate `remote_config`, `feature_flags`, `announcements`, `app_metrics`, or triage `feedback_items`.
2. **Zero PII Exposure:** No private user emails, phone numbers, or chat messages are stored in any public collection. `remote_config`, `feature_flags`, and active `announcements` contain strictly public platform configuration.
3. **Immutable Audit Ownership & Timestamps:** Every `createdAt` and `authorUid` is immutable after creation and validated strictly against `request.time` and `request.auth.uid`.
4. **Atomic Voting Synchronization:** Upvoting a `feedback_items/{itemId}` document requires both creating `/feedback_items/{itemId}/votes/{uid}` and incrementing `votesCount` by exactly `1` in the same Firestore write batch (`existsAfter` / `getAfter`).
5. **Terminal State Locking:** Once a `feedback_items/{itemId}` status becomes `shipped` or `closed`, non-admin authors can no longer edit it; only verified admins retain override authority.
6. **Secure List Enforcement:** Every `allow list` rule evaluates `resource.data` or pure token-based bootstrapped admin verification without `get()`/`exists()` database lookups.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Email Spoofing Admin Bypass:** `email == 'nghuzayfa@gmail.com'` with `email_verified == false` attempting to update `remote_config/android_prod`.
2. **Self-Assigned Admin Escalation:** Standard verified user attempting to create `/admins/{theirUid}` with `role: 'owner'`.
3. **Shadow Field Injection:** Admin or user adding undeclared field `isVerified: true` to `feature_flags/voice_studio`.
4. **Oversized ID Poisoning:** Document ID > 128 chars or containing invalid symbols (`../evil$id`) on `feedback_items`.
5. **Author UID Spoofing:** User A creating a `feedback_items` document with `authorUid: 'user_b'`.
6. **Pre-Inflated Vote Forgery:** User creating a `feedback_items` document with `votesCount: 9999` or `status: 'shipped'`.
7. **Forged Client Timestamp:** Creating or updating a document with `createdAt` / `updatedAt` != `request.time`.
8. **Admin Reply Tampering:** Non-admin author updating `adminReply` or `status` on their own `feedback_items` doc.
9. **Terminal State Mutation:** Non-admin author editing `title` or `details` after `status == 'closed'`.
10. **Desynchronized Orphan Vote:** Creating `/feedback_items/{id}/votes/{uid}` without incrementing parent `votesCount` atomically in the same batch.
11. **Private Feedback Scraping:** Non-admin User B listing or reading User A's `visibility == 'private'` bug report.
12. **Draft Announcement Leak:** Anonymous or non-admin user reading an `announcements/{id}` document where `active == false`, or listing `app_metrics`.
