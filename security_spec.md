# Security Invariants & Specification — Amanah Band

## Roles
- **Unauthenticated or Unregistered Visitor**: No read/write access to Firestore documents. Can browse public band info, photos, and videos in read-only UI, but cannot upload/edit/delete photos or videos, cannot view CP personil (WhatsApp/HP numbers), and cannot view or mutate Saldo Kas & Buku Kas Band.
- **Registered Personnel (`isAdmin()` / `isBandMember('amanah')`)**: Bootstrapped registered personnel email (`ponco.hadi@gmail.com` with `email_verified == true`) or UID explicitly approved in `/admins/{uid}` or `/bands/amanah/memberships/{uid}`. Can read and update `/bands/amanah`, manage schedules, view and manage `FinanceEntry` documents under `/bands/amanah/finance/{entryId}`, view CP personil, and upload/edit/delete Photos & Videos.

## Key Security Invariants
1. **Fail-Closed Default**: Global catch-all `match /{document=**}` denies all reads and writes.
2. **Email & Gmail Verification Gate**: All writes and band access require `request.auth != null && request.auth.token.email_verified == true` and a `@gmail.com` address.
3. **No Self-Enrollment by Visitors**: Unregistered `@gmail.com` visitors cannot create `/bands/amanah` or self-enroll into `/bands/amanah/memberships/{uid}`; membership creation requires `isAdmin()`.
4. **No PII in Shared Documents**: `BandMembership` contains only `uid`, `bandId`, `displayName`, `role`, and `joinedAt` (no email addresses or phone numbers).
5. **No Blanket List Queries**: All `allow list` rules check `resource.data.bandId == bandId` paired with `isBandMember(bandId)`.
6. **Document ID & Schema Enforcement**: All path variables are validated with `isValidId()`; creates enforce `keys().hasAll(...) && keys().hasOnly(...)`; updates enforce `affectedKeys().hasOnly(...)` and preserve immutable fields (`bandId`, `createdBy`, `createdAt`).
7. **Server Timestamp Integrity**: `createdAt` and `updatedAt` (and `joinedAt`) must equal `request.time` on write.
8. **Type & Bounds Validation**: Strings, integers, numbers, enums, regexes (`date`, `startTime`, `soundcheckTime`), and `attendeeIds` array size (`<= 30`) match `firebase-blueprint.json`.
