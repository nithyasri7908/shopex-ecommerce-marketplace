# SHOPNEX Firestore Security Specification

## 1. Data Invariants

1. **Identity Isolation**: A customer profile under `/users/{userId}` can only be read or modified by that authenticated verified user (`request.auth.uid == userId`) or an administrator.
2. **No Self-Promoted Roles**: Admin access is determined strictly by `/admins/{uid}` membership or the verified primary admin email (`nithyasri5389@gmail.com` with `email_verified == true`), never from user profile fields or client claims.
3. **Catalog Integrity**: Public visitors can read `/products` and `/categories`, while only administrators may create, update, or delete products and categories.
4. **Order & Line-Item Ownership**: An order under `/orders/{orderId}` must have `userId == request.auth.uid` on creation, `createdAt == request.time`, and bounded subcollection line items under `/orders/{orderId}/items/{itemId}` validated against the parent order's `userId`.
5. **Terminal Order Locking**: Once an order reaches `Delivered` or `Cancelled`, customers cannot mutate it; only administrators may adjust order or payment status.
6. **Cart & Wishlist Isolation**: Documents under `/carts/{userId}/items/{productId}` and `/wishlists/{userId}/items/{productId}` are readable and writable exclusively by `request.auth.uid == userId`.

## 2. Adversarial Test Payloads ("Dirty Dozen")

1. **Unauthenticated Product Mutation**: `create /products/snx-fake` with `auth: null` -> `PERMISSION_DENIED`.
2. **Non-Admin Product Price Tampering**: `update /products/snx-mob-01` as regular customer modifying `discountedPrice` -> `PERMISSION_DENIED`.
3. **Self-Elevation to Admin**: `create /admins/attackerUid` as regular customer -> `PERMISSION_DENIED`.
4. **Cross-User PII Read**: `get /users/victimUid` as `attackerUid` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on Profile**: `create /users/attackerUid` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
6. **Spoofed Order Owner**: `create /orders/ord-99` with `userId: "victimUid"` while signed in as `attackerUid` -> `PERMISSION_DENIED`.
7. **Client-Forged Timestamp**: `create /orders/ord-100` with hardcoded `createdAt` string instead of `request.time` -> `PERMISSION_DENIED`.
8. **Cross-User Order Listing**: `list /orders` without matching `resource.data.userId == request.auth.uid` -> `PERMISSION_DENIED`.
9. **Customer Status Escalation**: `update /orders/ord-101` by owner changing `paymentStatus` to `Successful` -> `PERMISSION_DENIED`.
10. **Terminal Order Mutation**: `update /orders/ord-delivered` by customer after `status == "Delivered"` -> `PERMISSION_DENIED`.
11. **Oversized Document ID Poisoning**: `get /products/<200-char-id>` -> `PERMISSION_DENIED`.
12. **Unverified Email Write**: `create /users/unverifiedUid` when `request.auth.token.email_verified == false` -> `PERMISSION_DENIED`.
