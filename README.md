# SHOPNEX – Full-Stack Multi-Category E-Commerce Marketplace

SHOPNEX is a full-stack multi-category e-commerce marketplace built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Express.js**, **Firebase (Authentication + Cloud Firestore)**, and **Razorpay Standard Checkout (Test Mode + HMAC-SHA256 backend verification)**.

---

## 1. Platform Overview & Architecture

SHOPNEX separates public storefront browsing, authenticated customer persistence, authoritative server-side checkout calculations, cryptographic payment verification, and role-protected store operations:

- **Frontend (`src/`)**: React 19 SPA with React Router DOM, Context API state management (`CatalogContext`, `AuthContext`, `CartContext`, `WishlistContext`, `ToastContext`), Lucide icons, and Tailwind CSS v4.
- **Backend (`server.ts` & `server/`)**: Express.js API server mounting `/api/*` endpoints alongside Vite dev middleware in development and static `dist/` + SPA fallback in production on port `3000`.
- **Database & Auth (`firebase-applet-config.json`, `firestore.rules`)**: Firebase Google Sign-In (`signInWithPopup`) and Cloud Firestore named database (`ai-studio-shopnex-...`) with strict schema/ownership security rules, paired with `localStorage` fallback for guest & clearly labeled simulated demo sessions.
- **Payment Gateway (`server/services/razorpayService.ts`, `src/components/PaymentGatewayModal.tsx`)**: Server-authoritative cart pricing, Razorpay Order API (`RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`), interactive Razorpay Test Mode Simulator fallback when keys are omitted, HMAC-SHA256 signature verification, and webhook signature verification.

---

## 2. Technology Stack

| Layer | Technology |
| :--- | :--- |
| Frontend UI | React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React |
| Routing | React Router DOM v7 (`React.lazy` + `Suspense`) |
| Backend Runtime | Node.js v22, Express 4, `tsx` |
| Auth & Database | Firebase Auth (Google OAuth), Cloud Firestore, `firebase-admin` (ID token verification) |
| Payments | Razorpay Orders API, Razorpay Standard Checkout (`checkout.js`), HMAC-SHA256 verification |

---

## 3. Product Catalog (16 Departments & 112 Demo SKUs)

All sample inventory items are explicitly marked `isDemoProduct: true` across **16 categories**:

1. Mobiles and Electronics (`mobiles-electronics`)
2. Computers and Laptops (`computers-laptops`)
3. Men's Fashion (`mens-fashion`)
4. Women's Fashion (`womens-fashion`)
5. Kids' Fashion (`kids-fashion`)
6. Footwear (`footwear`)
7. Watches and Accessories (`watches-accessories`)
8. Home and Furniture (`home-furniture`)
9. Kitchen Appliances (`kitchen-appliances`)
10. Grocery and Daily Essentials (`grocery-essentials`)
11. Beauty and Personal Care (`beauty-personal-care`)
12. Health and Wellness (`health-wellness`)
13. Sports and Fitness (`sports-fitness`)
14. Toys and Games (`toys-games`)
15. Books and Stationery (`books-stationery`)
16. Automotive and Pet Supplies (`automotive-pet-supplies`)

---

## 4. Application Routes (20 Pages)

| Route | Page | Access |
| :--- | :--- | :--- |
| `/` | Home (Hero, Deals, 16 Categories, Trending, Brands, Best Sellers, Recommended, New Arrivals, Reviews, Newsletter) | Public |
| `/products` | Catalog Search, Filters (Category, Subcategory, Brand, Price, Rating, Stock), Sorting & Pagination | Public |
| `/products/:slug` | Product Details (Gallery, Specs, Stock, Add to Cart, Buy Now, Wishlist, Related Items) | Public |
| `/categories` | 16-Category Directory with Subcategories | Public |
| `/cart` | Shopping Cart (Quantity Controls, Savings, Free-Shipping Progress) | Public |
| `/wishlist` | Saved Wishlist with Move to Cart | Public |
| `/login` | Google Sign-In & Clearly Labeled Simulated Demo Auth | Public |
| `/register` | Google Sign-Up & Local Demo Account Registration | Public |
| `/profile` | Customer Shipping Info & Preferences (Firestore / Local Sync) | Protected |
| `/checkout` | Step 1: Customer Shipping Form & Server Pricing Check | Public |
| `/payment` | Step 2: Payment Method Selection (UPI, Debit, Credit, Net Banking, Wallets) & Razorpay Checkout | Public |
| `/payment/success/:reference` | Verified Payment Success Page | Public |
| `/payment/failure` | Payment Failed / Cancelled Page with Retry Action | Public |
| `/order-confirmation/:reference` | Order Receipt & Simulated Fulfillment Timeline | Public |
| `/orders` | Customer Order History & Tracking | Protected |
| `/admin` | Role-Protected Admin Console (Analytics, Product/Category CRUD, Orders, Customers) | Admin RBAC |
| `/about` | About SHOPNEX | Public |
| `/contact` | Support Form & Showroom Info | Public |
| `/faq` | Help Center FAQ | Public |
| `*` | 404 Not Found | Public |

---

## 5. REST API Endpoints (`server/routes/apiRoutes.ts`)

- `GET /api/health` — Returns gateway mode (`razorpay_api` or `test_simulator`), catalog counts, and status.
- `GET /api/categories` — Lists all marketplace categories and subcategories.
- `GET /api/products` — Supports `q`, `category`, `brand`, `minPrice`, `maxPrice`, `minRating`, `inStockOnly`, and `sort`.
- `GET /api/products/:id` — Lookup by product ID or slug.
- `POST /api/checkout/calculate` — Computes authoritative subtotal, markdown discounts, shipping (`$0` over `$150`, `$12` flat under `$150`), and total in cents.
- `POST /api/payments/create-order` — Validates shipping & stock, applies idempotency keys, creates a Razorpay order (live Test/Prod API or Test Simulator order), and returns non-secret checkout payload.
- `POST /api/payments/verify` — Verifies HMAC-SHA256 signature (`crypto.timingSafeEqual`), prevents replay of payment IDs, decrements authoritative stock, and creates confirmed order records.
- `POST /api/payments/webhook` — Verifies `X-Razorpay-Signature` against raw request buffer for asynchronous `payment.failed` and `refund.created` events.
- `GET /api/orders/by-reference/:reference` — Fetches order status by public reference.
- `GET /api/orders/mine` — Requires verified Firebase ID token; returns authenticated user's orders.
- `GET /api/admin/status`, `POST /api/admin/claim`, `POST /api/admin/login` — First-run passcode setup (`scrypt` salted hash) or environment `ADMIN_PASSCODE` authentication issuing in-memory Admin Bearer tokens.
- `GET /api/admin/overview`, `POST/PATCH/DELETE /api/admin/products`, `POST /api/admin/categories`, `PATCH /api/admin/orders/:id` — Protected by `requireAdmin` middleware (accepts Admin Bearer session token or verified Firebase Admin ID token).

---

## 6. Firestore Schema & Security (`firestore.rules`)

`firestore.rules` enforces default-deny globally, strict field allow-lists (`hasAll`, `hasOnly`), server timestamps (`== request.time`), and verified ownership:
- `users/{userId}` — Owner-only read/create/update; PII isolated from other shoppers.
- `admins/{adminId}` — Admin-managed role documents.
- `categories/{categoryId}` & `products/{productId}` — Public read, admin-only write.
- `orders/{orderId}` & `orders/{orderId}/items/{itemId}` — Owner-scoped read/create with terminal cancellation locks.
- `carts/{userId}/items/{productId}` & `wishlists/{userId}/items/{productId}` — Strict owner isolation.

---

## 7. Security Guarantees

1. **Zero Client-Trusted Pricing**: Frontend never dictates final order totals; `/api/payments/create-order` recalculates all line prices and shipping server-side.
2. **Cryptographic Verification**: Payment confirmation requires backend HMAC-SHA256 verification before inventory is decremented or order status is set to `Successful`.
3. **Zero Card / CVV Storage**: Debit and credit card modes operate via Razorpay Standard Checkout tokenization or non-collecting Test Simulator controls.
4. **Secret Isolation**: `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and `ADMIN_PASSCODE` stay strictly on the server in environment variables (`process.env`).
5. **Memory-Only Admin Tokens**: Custom Admin session tokens live solely in React state—never written to `localStorage` or `sessionStorage`.

---

## 8. Environment Variables (`.env.example`)

Copy `.env.example` to `.env` for local configuration (never commit real secrets):

```env
GEMINI_API_KEY="MY_GEMINI_API_KEY"
APP_URL="MY_APP_URL"
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
ADMIN_PASSCODE=
```

- Leave `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` blank to test end-to-end using the built-in **Razorpay Test Simulator** (supports UPI, Cards, Net Banking, Wallets, Success, Failure, and Cancel flows).
- Provide Razorpay `rzp_test_...` credentials to invoke the real Razorpay Orders REST API and `https://checkout.razorpay.com/v1/checkout.js`.

---

## 9. Local Development, Linting & Production Build

```bash
# Install dependencies
npm install

# Run full-stack development server (Express API + Vite SPA on port 3000)
npm run dev

# Type-check TypeScript
npm run lint

# Lint Firestore security rules
npx eslint firestore.rules

# Build production frontend bundle
npm run build

# Start production Express server (serves /api + dist/ SPA on port 3000)
NODE_ENV=production npm start
```
