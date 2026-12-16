# Security Specification — Creative Studio Intake

## 1. Data Invariants
1. **PII Isolation (`/users/{userId}`)**: A staff profile document contains `email` and `displayName`. Only the owning authenticated & verified user (`request.auth.uid == userId`) or a verified Studio Admin may read or write it. Collection-wide listing of `/users` is disabled.
2. **Per-User Draft Isolation (`/drafts/{userId}`)**: An active intake draft belongs strictly to `userId` (`ownerId == request.auth.uid`). No other user can read, list, create, modify, or delete another staff member's draft.
3. **Request Ownership & Immutability (`/requests/{requestId}`)**:
   - Every submitted creative request must have `ownerId == request.auth.uid`, a valid `#CS-YYYY-NNN` ID format, `1..6` valid creative units, and server-verified `createdAt == request.time` and `updatedAt == request.time`.
   - On update, `id`, `ownerId`, `requesterName`, `requesterEmail`, `createdAt`, and `draftSnapshot` are immutable. Only `status` and `updatedAt` may change (by the owner or a verified Studio Admin).
   - List queries on `/requests` are restricted at the rule level (`resource.data.ownerId == request.auth.uid || isAdmin()`).

## 2. "Dirty Dozen" Adversarial Test Payloads
1. **Unauthenticated Read/Write**: Reading `/requests` or creating `/drafts/abc` when `request.auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Creating `/requests/req1` with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Owner Spoofing on Create**: User A (`uidA`) creating `/requests/req1` with `ownerId: "uidB"` -> `PERMISSION_DENIED`.
4. **Shadow / Ghost Field Injection**: Creating `/users/uidA` with an extra `isAdmin: true` or `role: "admin"` field -> `PERMISSION_DENIED` (blocked by `keys().hasOnly(...)`).
5. **Cross-User Draft Snooping**: User A reading `/drafts/uidB` -> `PERMISSION_DENIED`.
6. **Blanket List Scraping**: Listing `/requests` without `where('ownerId', '==', uid)` as a non-admin -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Creating `/requests/req1` with a backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Creating `/requests/invalid$$id` or a 500-char document ID -> `PERMISSION_DENIED` (blocked by `isValidId`).
9. **Oversized String Payload (Denial of Wallet)**: Setting `projectTitle` to 5,000 characters or `synopsis` to 50,000 characters -> `PERMISSION_DENIED`.
10. **Unbounded Array Injection**: Setting `units` to 50 items or empty `[]` -> `PERMISSION_DENIED`.
11. **Immutable Field Mutation**: Updating `ownerId` or `createdAt` on an existing `/requests/{requestId}` -> `PERMISSION_DENIED`.
12. **Invalid Status Value**: Updating `/requests/{requestId}` `status` to `"Approved"` or `"Deleted"` outside `['Submitted', 'In Production']` -> `PERMISSION_DENIED`.
