/**
 * Security Rules Verification Spec & TDD Test Matrix (Dirty Dozen + RBAC)
 * Intended for validation against @firebase/rules-unit-testing or security audit checklist.
 */

export interface RuleTestCase {
  id: string;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actor: 'anonymous' | 'unverified_user' | 'band_member_a' | 'band_member_b' | 'admin';
  expected: 'ALLOW' | 'DENY';
  description: string;
}

export const FIRESTORE_RULE_TEST_MATRIX: RuleTestCase[] = [
  {
    id: 'anon-deny-band-read',
    targetPath: '/bands/amanah',
    operation: 'get',
    actor: 'anonymous',
    expected: 'DENY',
    description: 'Unauthenticated callers cannot read shared band profile.',
  },
  {
    id: 'anon-deny-schedules-list',
    targetPath: '/bands/amanah/schedules',
    operation: 'list',
    actor: 'anonymous',
    expected: 'DENY',
    description: 'Unauthenticated callers cannot list schedules.',
  },
  {
    id: 'unverified-deny-membership-create',
    targetPath: '/bands/amanah/memberships/uid_unverified',
    operation: 'create',
    actor: 'unverified_user',
    expected: 'DENY',
    description: 'Users with email_verified != true cannot join band workspace.',
  },
  {
    id: 'member-deny-role-escalation',
    targetPath: '/bands/amanah/memberships/uid_a',
    operation: 'create',
    actor: 'band_member_a',
    expected: 'DENY',
    description: 'Client cannot self-assign role: admin when creating membership.',
  },
  {
    id: 'member-allow-self-membership',
    targetPath: '/bands/amanah/memberships/uid_a',
    operation: 'create',
    actor: 'band_member_a',
    expected: 'ALLOW',
    description: 'Verified Google user can create their own non-PII band membership with role=member.',
  },
  {
    id: 'member-allow-profile-update',
    targetPath: '/bands/amanah',
    operation: 'update',
    actor: 'band_member_b',
    expected: 'ALLOW',
    description: 'Any verified band member can update BandProfile fields without mutating createdBy/createdAt.',
  },
  {
    id: 'member-deny-profile-immutable-override',
    targetPath: '/bands/amanah',
    operation: 'update',
    actor: 'band_member_b',
    expected: 'DENY',
    description: 'BandProfile update changing bandId, createdBy, or createdAt is denied.',
  },
  {
    id: 'member-allow-schedule-create',
    targetPath: '/bands/amanah/schedules/ev-new-1',
    operation: 'create',
    actor: 'band_member_a',
    expected: 'ALLOW',
    description: 'Verified band member can create a valid ScheduleEvent with server timestamps.',
  },
  {
    id: 'member-deny-schedule-oversized-title',
    targetPath: '/bands/amanah/schedules/ev-bad-1',
    operation: 'create',
    actor: 'band_member_a',
    expected: 'DENY',
    description: 'ScheduleEvent with title > 160 chars or invalid date format is denied.',
  },
  {
    id: 'member-deny-schedule-invalid-id-traversal',
    targetPath: '/bands/amanah/schedules/bad$id',
    operation: 'create',
    actor: 'band_member_a',
    expected: 'DENY',
    description: 'Document ID containing disallowed characters fails isValidId.',
  },
  {
    id: 'member-allow-schedule-update-by-peer',
    targetPath: '/bands/amanah/schedules/ev-new-1',
    operation: 'update',
    actor: 'band_member_b',
    expected: 'ALLOW',
    description: 'Any verified band member can edit schedule details or toggle attendance.',
  },
  {
    id: 'member-allow-schedule-delete-by-peer',
    targetPath: '/bands/amanah/schedules/ev-new-1',
    operation: 'delete',
    actor: 'band_member_b',
    expected: 'ALLOW',
    description: 'Any verified band member can delete a schedule.',
  },
  {
    id: 'member-deny-band-delete',
    targetPath: '/bands/amanah',
    operation: 'delete',
    actor: 'band_member_a',
    expected: 'DENY',
    description: 'Regular band members cannot delete the root band document.',
  },
  {
    id: 'anon-deny-finance-list',
    targetPath: '/bands/amanah/finance',
    operation: 'list',
    actor: 'anonymous',
    expected: 'DENY',
    description: 'Unauthenticated callers cannot list or read band cashbook entries.',
  },
  {
    id: 'member-allow-finance-list',
    targetPath: '/bands/amanah/finance',
    operation: 'list',
    actor: 'band_member_a',
    expected: 'ALLOW',
    description: 'Signed-in verified band members can list shared cashbook entries.',
  },
  {
    id: 'member-allow-finance-create',
    targetPath: '/bands/amanah/finance/f-new-1',
    operation: 'create',
    actor: 'band_member_a',
    expected: 'ALLOW',
    description: 'Signed-in verified band members can record valid cashbook entries.',
  },
  {
    id: 'non-gmail-deny-membership-create',
    targetPath: '/bands/amanah/memberships/uid_nongmail',
    operation: 'create',
    actor: 'unverified_user',
    expected: 'DENY',
    description: 'Non-gmail.com accounts are rejected by isVerified() email domain check.',
  },
];
