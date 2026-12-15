# Security Invariants & Specification — Amanah Band

## Roles
- **Unauthenticated Visitor**: No read/write access to Firestore documents. Can view local default band information in read-only UI until signing in with Google, except Saldo Kas & Buku Kas Band which are hidden until login.
- **Verified Band Member (`isVerified()` + `/bands/{bandId}/memberships/{uid}`)**: Signed-in Google user (`email_verified == true` and `@gmail.com` email) with a membership record under `/bands/amanah/memberships/{uid}`. Can read and update the shared `BandProfile` (`/bands/amanah`), can read, create, update, and delete `ScheduleEvent` documents under `/bands/amanah/schedules/{scheduleId}`, and can view and manage `FinanceEntry` documents under `/bands/amanah/finance/{entryId}`.
- **Admin (`isAdmin()`)**: Bootstrapped admin (`ponco.hadi@gmail.com` with `email_verified == true`) or UID in `/admins/{uid}`. Can also delete `/bands/{bandId}` or remove any membership.

## Key Security Invariants
1. **Fail-Closed Default**: Global catch-all `match /{document=**}` denies all reads and writes.
2. **Email & Gmail Verification Gate**: All writes and band membership joins require `request.auth != null && request.auth.token.email_verified == true` and a `@gmail.com` address.
3. **No Self-Escalation**: Creating a membership document forces `role == 'member'`, `uid == request.auth.uid`, `userId == request.auth.uid`, `bandId == 'amanah'`, and `joinedAt == request.time`. `role` is immutable on update.
4. **No PII in Shared Documents**: `BandMembership` contains only `uid`, `bandId`, `displayName`, `role`, and `joinedAt` (no email addresses or phone numbers).
5. **No Blanket List Queries**: All `allow list` rules check `resource.data.bandId == bandId` paired with `isBandMember(bandId)`.
6. **Document ID & Schema Enforcement**: All path variables are validated with `isValidId()`; creates enforce `keys().hasAll(...) && keys().hasOnly(...)`; updates enforce `affectedKeys().hasOnly(...)` and preserve immutable fields (`bandId`, `createdBy`, `createdAt`).
7. **Server Timestamp Integrity**: `createdAt` and `updatedAt` (and `joinedAt`) must equal `request.time` on write.
8. **Type & Bounds Validation**: Strings, integers, numbers, enums, regexes (`date`, `startTime`, `soundcheckTime`), and `attendeeIds` array size (`<= 30`) match `firebase-blueprint.json`.
