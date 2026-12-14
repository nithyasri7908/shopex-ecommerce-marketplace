import type { FaqItem } from '../types';

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Orders & Shipping',
    question: 'How long does standard shipping take and when is it free?',
    answer:
      'Orders over $150 qualify for complimentary express ground shipping (2–4 business days). Orders under $150 ship for a flat $12 fee and typically arrive within 3–5 business days.',
  },
  {
    id: 'faq-2',
    category: 'Payments & Security',
    question: 'How does Razorpay Test Mode checkout work on SHOPNEX?',
    answer:
      'SHOPNEX integrates Razorpay Standard Checkout across UPI, Debit Card, Credit Card, Net Banking, and Digital Wallets. Every checkout amount is calculated authoritatively on our Express backend and verified via HMAC-SHA256 signature verification. When live Razorpay keys are not set, the interactive Razorpay Test Mode gateway simulates success, failure, and cancellation cleanly with zero real charges.',
  },
  {
    id: 'faq-3',
    category: 'Returns & Warranty',
    question: 'What is your return policy across all 16 departments?',
    answer:
      'Unopened electronics, unworn apparel, and home goods with original packaging may be returned within 30 days of delivery. Hardware and kitchen appliances include a 2-year warranty policy.',
  },
  {
    id: 'faq-4',
    category: 'Account & Persistence',
    question: 'How are my cart, wishlist, and order history persisted?',
    answer:
      'When signed in with Google (Firebase Authentication), your profile, shopping cart, saved wishlist, and verified orders sync to Cloud Firestore alongside instant local browser state. Guest and Demo Account sessions persist locally in browser storage.',
  },
  {
    id: 'faq-5',
    category: 'Catalog & Demo Inventory',
    question: 'Are the 112 marketplace items real products for purchase?',
    answer:
      'The 112 SKUs across our 16 departments are clearly labeled demo marketplace items for demonstrating search, filtering, stock management, checkout calculation, and order tracking.',
  },
  {
    id: 'faq-6',
    category: 'Products & Stock',
    question: 'How does inventory availability update after an order?',
    answer:
      'Verified payments decrement product stock levels on the server in real time, automatically switching items between In Stock, Low Stock, and Out of Stock.',
  },
];
