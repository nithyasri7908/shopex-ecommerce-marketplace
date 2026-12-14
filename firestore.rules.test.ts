/**
 * SHOPNEX Firestore Security Rules Adversarial Payload Matrix ("Dirty Dozen")
 * Maps each payload invariant to its expected PERMISSION_DENIED enforcement in firestore.rules.
 */

export interface SecurityTestCase {
  id: string;
  description: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: SecurityTestCase[] = [
  {
    id: 'DD-01',
    description: 'Unauthenticated product creation blocked by isAdmin()',
    path: '/products/snx-fake-01',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'snx-fake-01', name: 'Fake Product' },
  },
  {
    id: 'DD-02',
    description: 'Customer attempting to alter product discountedPrice blocked by isAdmin()',
    path: '/products/snx-me-01',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { discountedPrice: 1 },
  },
  {
    id: 'DD-03',
    description: 'Regular user self-promoting to admins collection blocked by isAdmin()',
    path: '/admins/attacker-uid',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'attacker-uid', email: 'attacker@example.com' },
  },
  {
    id: 'DD-04',
    description: 'Cross-user PII profile read blocked by isOwner(userId)',
    path: '/users/victim-uid',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    description: 'Shadow field injection (isAdmin: true) on user profile blocked by hasOnly()',
    path: '/users/attacker-uid',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'attacker-uid', name: 'Mallory', email: 'm@example.com', isAdmin: true },
  },
  {
    id: 'DD-06',
    description: 'Spoofed order ownership blocked by incoming().userId == request.auth.uid',
    path: '/orders/ord-spoof-01',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { userId: 'victim-uid', reference: 'SNX-9999', total: 100 },
  },
  {
    id: 'DD-07',
    description: 'Client-forged createdAt timestamp blocked by incoming().createdAt == request.time',
    path: '/orders/ord-time-01',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { userId: 'caller-uid', createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 'DD-08',
    description: 'Unfiltered order listing blocked by resource.data.userId == request.auth.uid',
    path: '/orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    description: 'Customer self-marking paymentStatus as Successful blocked by affectedKeys().hasOnly()',
    path: '/orders/ord-own-01',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { paymentStatus: 'Successful' },
  },
  {
    id: 'DD-10',
    description: 'Customer mutating terminal Delivered order blocked by status terminal gate',
    path: '/orders/ord-delivered-01',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { status: 'Cancelled' },
  },
  {
    id: 'DD-11',
    description: 'Oversized document ID poisoning blocked by isValidId()',
    path: `/products/${'a'.repeat(200)}`,
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    description: 'Unverified email user write blocked by email_verified == true',
    path: '/users/unverified-uid',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'unverified-uid', name: 'Unverified', email: 'u@example.com' },
  },
];
