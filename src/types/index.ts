export type CategorySlug =
  | 'mobiles-electronics'
  | 'computers-laptops'
  | 'mens-fashion'
  | 'womens-fashion'
  | 'kids-fashion'
  | 'footwear'
  | 'watches-accessories'
  | 'home-furniture'
  | 'kitchen-appliances'
  | 'grocery-essentials'
  | 'beauty-personal-care'
  | 'health-wellness'
  | 'sports-fitness'
  | 'toys-games'
  | 'books-stationery'
  | 'automotive-pet-supplies';

export type AvailabilityStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export interface Category {
  id: CategorySlug;
  name: string;
  description: string;
  image: string;
  subcategories: string[];
  featuredLabel: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  brand: string;
  description: string;
  highlights: string[];
  price: number;
  discountPrice?: number;
  category: string;
  categorySlug: CategorySlug;
  subcategory: string;
  rating: number;
  reviewCount: number;
  popularity: number;
  availability: AvailabilityStatus;
  stockCount: number;
  image: string;
  gallery?: string[];
  isTrending?: boolean;
  isBestSeller?: boolean;
  isDealOfTheDay?: boolean;
  isNewArrival?: boolean;
  isRecommended?: boolean;
  isDemoProduct: boolean;
  createdAt: string;
  specs: Record<string, string>;
}

export interface CartEntry {
  productId: string;
  quantity: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  createdAt: string;
  authProvider: 'firebase-google' | 'simulated-demo';
  isAdmin?: boolean;
  isDemoAccount?: boolean;
}

export interface UserPreferences {
  newsletterSubscribed: boolean;
  defaultSort: SortOption;
  shippingUpdates: boolean;
}

export type SortOption =
  | 'popularity'
  | 'price-asc'
  | 'price-desc'
  | 'rating-desc'
  | 'newest';

export type OrderStatus =
  | 'Confirmed'
  | 'Preparing Shipment'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentStatus =
  | 'Pending'
  | 'Successful'
  | 'Failed'
  | 'Cancelled'
  | 'Refunded';

export type PaymentMethodCode =
  | 'upi'
  | 'debit_card'
  | 'credit_card'
  | 'net_banking'
  | 'wallet';

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  image: string;
  originalPrice: number;
  unitPrice: number;
  quantity: number;
}

export interface ShippingDetails {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface TrackingStep {
  label: string;
  timestamp: string;
  completed: boolean;
}

export interface Order {
  id: string;
  reference: string;
  userId: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethodCode;
  paymentMethodLabel: string;
  paymentReference: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  isTestTransaction: boolean;
  items: OrderItem[];
  subtotal: number;
  discountTotal: number;
  shippingFee: number;
  total: number;
  shipping: ShippingDetails;
  trackingSteps: TrackingStep[];
}

export interface CustomerReview {
  id: string;
  author: string;
  role: string;
  location: string;
  productName: string;
  rating: number;
  quote: string;
  date: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}
