# Security Specification (Firestore Rules)

## 1. Data Invariants
1. **Default Deny**: Every path not explicitly matched is denied for all reads and writes.
2. **Exclusive Verified Identity**: Only an authenticated user with verified email `djhilt1995@gmail.com` (`request.auth.token.email_verified == true`) may access user-owned documents matching `userId == request.auth.uid`.
3. **Version Gate (`schemaVersion == 2`)**: All writes from client SDKs to `conversations`, `vault_items`, `vault_entries`, `settings`, and `memories` MUST carry `schemaVersion == 2`, invalidating older software builds.
4. **No Cross-User Access / No List Scraping**: Every `allow list` explicitly requires `resource.data.userId == request.auth.uid`.
5. **Strict Path & Field Bounds**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and every string and array enforces explicit `.size()` bounds.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated read/write to `users/{uid}/vault_items/{itemId}`.
2. Authenticated non-owner (`other@example.com`) write to `users/{uid}/conversations/{convoId}`.
3. Unverified email spoofing (`email == 'djhilt1995@gmail.com'`, `email_verified == false`).
4. Previous software version write missing `schemaVersion` or setting `schemaVersion: 1`.
5. Shadow field injection (`isAdmin: true`) on `users/{uid}` or `vault_items`.
6. Cross-owner `userId` spoofing inside payload (`userId: "victim_uid"`).
7. Oversized path ID poisoning (`convoId` > 128 chars or containing `/..`).
8. List query without `userId` match (`resource.data.userId == request.auth.uid`).
9. Type poisoning (`title: 12345` or `xp: "999"`).
10. Oversized payload string (`encryptedPayload.size() > 1000000`).
11. Deleting protected root `users/{uid}` document (`allow delete: if false`).
12. Mutating immutable `createdAt` or `userId` during `update`.
