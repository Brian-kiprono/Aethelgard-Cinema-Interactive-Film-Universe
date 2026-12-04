# Security Specification & Payload-First TDD Matrix

## 1. Data Invariants
1. **Identity Isolation**: Users may only read or mutate their own `users/{userId}`, `progress/{progressId}`, and `favorites/{favoriteId}` documents where `userId == request.auth.uid` and `request.auth.token.email_verified == true`.
2. **No Self-Privilege Escalation**: A user creating or updating `users/{userId}` cannot set `role: 'admin'` or `accountStatus: 'suspended'`, and cannot tamper with `uid` or `createdAt`.
3. **Catalog & Asset Integrity**: Only verified admins (`isAdmin()`) may create, update, publish, unpublish, or delete `worlds/{worldId}` or `assets/{assetId}`. Unauthenticated and standard users can only read `worlds/{worldId}` where `published == true`.
4. **Strict Payload Boundaries**: Every write validates exact allowed keys (`hasAll` + `hasOnly`), string `.size()` upper bounds, array `.size()` limits (`<= 50`), valid IDs (`^[a-zA-Z0-9_\-]+$`), and server timestamps (`request.time`) on `createdAt`/`updatedAt`/`lastVisitedAt`.
5. **Query Enforcer**: `allow list` on `progress` and `favorites` strictly requires `resource.data.userId == request.auth.uid || isAdmin()`, preventing collection-wide scraping.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field Injection on User Profile**: `users/{uid}` create with `{ ..., isAdmin: true }` -> Rejected by `hasOnly(...)`.
2. **Self-Role Escalation**: `users/{uid}` create or update with `{ role: 'admin' }` by non-admin -> Rejected by `role == 'explorer'` gate and `affectedKeys().hasOnly(...)`.
3. **PII Cross-User Read**: `get(/users/victimUid)` by `attackerUid` -> Rejected by `isOwner(userId) || isAdmin()`.
4. **Unverified EmailSpoof**: `request.auth.token.email == 'chleij69@gmail.com'` with `email_verified == false` -> Rejected by `request.auth.token.email_verified == true`.
5. **ID Poisoning**: Document ID with >128 chars or slashes/dots (`worlds/../../etc`) -> Rejected by `isValidId()`.
6. **Oversized String DoW**: `users/{uid}` update with `displayName` of 5,000 characters -> Rejected by `displayName.size() <= 100`.
7. **Unbounded Array Bomb**: `progress/{id}` write with 500 `completedEventIds` -> Rejected by `completedEventIds.size() <= 50`.
8. **Foreign Progress Spoofing**: `progress/victim_world` create by `attackerUid` with `userId: 'victim'` -> Rejected by `incoming().userId == request.auth.uid`.
9. **Client Timestamp Forgery**: `favorites/{id}` create with `createdAt: '2020-01-01T00:00:00Z'` instead of `request.time` -> Rejected by `incoming().createdAt == request.time`.
10. **Immutable Field Tampering**: `progress/{id}` update attempting to change `worldId` or `userId` -> Rejected by `affectedKeys().hasOnly(...)` and `incoming().userId == existing().userId`.
11. **Non-Admin World Publish**: `worlds/lost-civilization` update by standard explorer -> Rejected by `isAdmin()`.
12. **Blanket Collection Scrape**: `list(/progress)` without `where('userId', '==', uid)` -> Rejected by `allow list: if isSignedIn() && (resource.data.userId == request.auth.uid || isAdmin())`.
