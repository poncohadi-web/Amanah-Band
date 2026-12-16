/**
 * Security Rules Verification Spec & TDD Test Matrix (Dirty Dozen + RBAC)
 * Intended for validation against @firebase/rules-unit-testing or security audit checklist.
 */

export interface RuleTestCase {
  id: string;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actor:
    | 'anonymous'
    | 'unverified_user'
    | 'unregistered_gmail_visitor'
    | 'approved_member'
    | 'admin_ponco';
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
    description: 'Users with email_verified != true cannot access or join band workspace.',
  },
  {
    id: 'visitor-deny-self-membership-create',
    targetPath: '/bands/amanah/memberships/uid_visitor',
    operation: 'create',
    actor: 'unregistered_gmail_visitor',
    expected: 'DENY',
    description: 'Unregistered @gmail.com visitors cannot self-enroll into band memberships.',
  },
  {
    id: 'visitor-deny-finance-list',
    targetPath: '/bands/amanah/finance',
    operation: 'list',
    actor: 'unregistered_gmail_visitor',
    expected: 'DENY',
    description: 'Unregistered @gmail.com visitors cannot list or read band cashbook entries.',
  },
  {
    id: 'visitor-deny-finance-create',
    targetPath: '/bands/amanah/finance/f-visitor-1',
    operation: 'create',
    actor: 'unregistered_gmail_visitor',
    expected: 'DENY',
    description: 'Unregistered @gmail.com visitors cannot write band cashbook entries.',
  },
  {
    id: 'admin-deny-role-escalation-in-membership',
    targetPath: '/bands/amanah/memberships/uid_ponco',
    operation: 'create',
    actor: 'admin_ponco',
    expected: 'DENY',
    description: 'Membership creation requires role=member and valid schema.',
  },
  {
    id: 'admin-allow-self-membership',
    targetPath: '/bands/amanah/memberships/uid_ponco',
    operation: 'create',
    actor: 'admin_ponco',
    expected: 'ALLOW',
    description: 'Verified registered email ponco.hadi@gmail.com can initialize band membership.',
  },
  {
    id: 'member-allow-profile-update',
    targetPath: '/bands/amanah',
    operation: 'update',
    actor: 'approved_member',
    expected: 'ALLOW',
    description: 'Approved band member can update BandProfile fields without mutating createdBy/createdAt.',
  },
  {
    id: 'member-deny-profile-immutable-override',
    targetPath: '/bands/amanah',
    operation: 'update',
    actor: 'approved_member',
    expected: 'DENY',
    description: 'BandProfile update changing bandId, createdBy, or createdAt is denied.',
  },
  {
    id: 'admin-allow-schedule-create',
    targetPath: '/bands/amanah/schedules/ev-new-1',
    operation: 'create',
    actor: 'admin_ponco',
    expected: 'ALLOW',
    description: 'Verified registered personnel can create a valid ScheduleEvent with server timestamps.',
  },
  {
    id: 'admin-deny-schedule-oversized-title',
    targetPath: '/bands/amanah/schedules/ev-bad-1',
    operation: 'create',
    actor: 'admin_ponco',
    expected: 'DENY',
    description: 'ScheduleEvent with title > 160 chars or invalid date format is denied.',
  },
  {
    id: 'admin-deny-schedule-invalid-id-traversal',
    targetPath: '/bands/amanah/schedules/bad$id',
    operation: 'create',
    actor: 'admin_ponco',
    expected: 'DENY',
    description: 'Document ID containing disallowed characters fails isValidId.',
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
    id: 'admin-allow-finance-list',
    targetPath: '/bands/amanah/finance',
    operation: 'list',
    actor: 'admin_ponco',
    expected: 'ALLOW',
    description: 'Verified ponco.hadi@gmail.com can list shared cashbook entries.',
  },
  {
    id: 'admin-allow-finance-create',
    targetPath: '/bands/amanah/finance/f-new-1',
    operation: 'create',
    actor: 'admin_ponco',
    expected: 'ALLOW',
    description: 'Verified ponco.hadi@gmail.com can record valid cashbook entries.',
  },
];
