# Security Specification — SuriyaSolar Visitor History

## 1. Data Invariants

1. **Zero-Trust Default Deny**: Every unmatched path in `/databases/{database}/documents` is denied by default.
2. **Aggregate Counter Integrity (`site_stats/overview`)**:
   - Only document ID `overview` is permitted (`statsId == 'overview'`).
   - Initial creation requires `totalVisits == 1`, `dailyCount == 1`, valid `YYYY-MM-DD` `lastVisitedDate`, and `lastVisitedAt == request.time`.
   - Every update MUST increment `totalVisits` by **exactly +1** (`incoming().totalVisits == existing().totalVisits + 1`) and either increment `dailyCount` by +1 (same date) or reset `dailyCount` to 1 (new date), with `lastVisitedAt == request.time`.
   - Deleting `site_stats/overview` is forbidden for all non-admin users (and disallowed in normal flows).
3. **Immutable Non-PII Visit Logs (`visit_logs/{visitId}`)**:
   - `visitId` must pass `isValidId(visitId)` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars).
   - Every created document must pass `isValidVisitLog(incoming())` with strict `hasAll` + `hasOnly` keys, exact enum validation (`deviceType`, `selectedSize`, `region`), string `.size()` caps, regex patterns, and server timestamp `createdAt == request.time`.
   - Creation must occur atomically alongside `site_stats/overview` (`existsAfter(/databases/$(database)/documents/site_stats/overview)`).
   - `visit_logs` documents are **immutable** (`allow update: if false;`).
   - Reading (`get`, `list`) and deleting `visit_logs` are strictly restricted to verified admins (`isAdmin()`).
4. **Admin Isolation (`admins/{adminUid}`)**:
   - No client may self-assign admin status (`allow create, update, delete: if false;` unless already a verified bootstrapped admin, or managed via console).
   - `isAdmin()` enforces `request.auth != null && request.auth.token.email_verified == true` before checking bootstrapped admin emails or `/admins/$(request.auth.uid)`.

## 2. The "Dirty Dozen" Attack Payloads (All MUST return PERMISSION_DENIED)

1. **Shadow Field Injection on VisitLog**: Creating `visit_logs/v1` with an extra `"isAdmin": true` ghost field.
2. **Unverified Admin Email Spoofing**: Reading `visit_logs` with `email: "onetony529@gmail.com"` when `email_verified: false`.
3. **Non-Admin Listing Visit Logs**: Authenticated regular user calling `list` on `visit_logs`.
4. **Anonymous Reading Visit Logs**: Unauthenticated client calling `get` or `list` on `visit_logs`.
5. **VisitLog Mutation (Tampering)**: Attempting `update` on an existing `visit_logs/{visitId}` document.
6. **ID Poisoning Attack**: Creating `visit_logs` with a 200-char ID or invalid characters (`../evil`).
7. **Oversized Referrer (Denial of Wallet)**: Creating `visit_logs/v2` with a 5,000-character `referrer` string.
8. **Fake Client Timestamp**: Creating `visit_logs/v3` with a backdated `createdAt` instead of `request.time`.
9. **Invalid Enum Poisoning**: Creating `visit_logs/v4` with `deviceType: "botnet"` or `selectedSize: "99kw"`.
10. **Counter Inflation Attack**: Updating `site_stats/overview` with `totalVisits: existing.totalVisits + 1000`.
11. **Arbitrary Stats Document Injection**: Creating `site_stats/custom_fake` instead of `site_stats/overview`.
12. **Privilege Escalation on Admins**: Non-admin user attempting `setDoc` on `admins/{uid}` to grant themselves admin role.
