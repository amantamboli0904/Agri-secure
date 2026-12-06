# Security Specification & Phase 0 Payload TDD

## 1. Data Invariants

1. **Identity & Email Verification**: All read and write access to application data requires an authenticated user with `request.auth.token.email_verified == true`.
2. **Self-Assigned Role Prevention**: A regular user creating `/users/{uid}` may only create `role` in `['farmer', 'manufacturer']`. Setting `role == 'government'` requires `isAdmin()`. Role is immutable after creation.
3. **Seller Approval Gate**: Creating `/sellers/{sellerId}` strictly requires `status == 'Pending'`, `ownerUid == request.auth.uid`, and an existing `/users/{uid}` document with `role == 'manufacturer'`. Only `isAdmin()` can transition `status` to `'Approved'` or `'Blocked'`.
4. **Approved Manufacturer Product Gate**: Creating `/products/{productId}` requires the parent `/sellers/{sellerId}` document to exist, have `ownerUid == request.auth.uid`, and have `status == 'Approved'`.
5. **Dual-QR & Scratch Code Secrecy**: Plaintext `scratchCode` is NEVER stored on `/packets/{packetId}`. It is stored solely in `/packets/{packetId}/secret/slip`, readable only by the owning manufacturer (`ownerUid == request.auth.uid`) or `isAdmin()`.
6. **Terminal Redemption Locking**: `/packets/{packetId}` transitions from `status == 'unused'` to `status == 'used'` exactly once, recording `redeemedByUid == request.auth.uid` and `redeemedAt == request.time`. Once `'used'`, no non-admin update can revert or modify it.
7. **PII Isolation**: Contact details (`email`, `mobile`, `phone`, `village`, `address`) are isolated in `/users/{uid}/private/info` and `/sellers/{sellerId}/private/contact`, accessible only to the owner or `isAdmin()`.
8. **Temporal & Structural Integrity**: Every `createdAt`, `updatedAt`, `registeredAt`, `reportedAt`, `scannedAt`, and `redeemedAt` timestamp must equal `request.time`. Every document enforces strict `keys().hasAll(...) && keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)

1. **Unverified Email Spoofing**: Admin-matching email token with `email_verified: false` reading `/admins/{uid}` or approving a seller.
2. **Self-Assigned Admin Role**: User creating `/users/{uid}` with `{ "uid": uid, "role": "government", "name": "Attacker", ... }`.
3. **Role Escalation Update**: Existing farmer updating `/users/{uid}` with `{ "role": "manufacturer" }` or `{ "role": "government" }`.
4. **Self-Approved Seller**: Manufacturer creating `/sellers/{sellerId}` with `{ "status": "Approved", ... }`.
5. **Unapproved Product Creation**: Pending or Blocked manufacturer creating `/products/{productId}` referencing their non-Approved seller.
6. **Cross-Tenant Product Hijack**: Manufacturer B creating `/products/{productId}` with `sellerId` belonging to Manufacturer A.
7. **Shadow Ghost Field**: Creating `/sellers/{sellerId}` with all valid fields plus `"isVerified": true`.
8. **Packet Replay / Un-Redeem**: Farmer attempting to update `/packets/{packetId}` where existing `status == 'used'` back to `{ "status": "unused" }`.
9. **Scratch Code List Scraping**: Farmer attempting to query (`list`) `/packets` or `/packets/{packetId}/secret/slip`.
10. **PII Cross-Read**: Farmer A attempting to `get` `/users/{farmerB}/private/info` or `/sellers/{sellerId}/private/contact`.
11. **ID Poisoning**: Creating `/products/{long200CharId}` or `/products/bad$id` with invalid characters/length.
12. **Client Timestamp Forgery**: Creating `/fakeReports/{id}` with a backdated `reportedAt` client timestamp instead of `serverTimestamp()` (`request.time`).
