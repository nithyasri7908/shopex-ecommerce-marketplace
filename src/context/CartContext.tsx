import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { CreatePaymentOrderResponse } from '../services/apiClient';
import type { CartEntry, PaymentMethodCode, Product, ShippingDetails } from '../types';
import { getEffectivePrice } from '../utils/format';
import { readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage';
import { useAuth } from './AuthContext';
import { useCatalog } from './CatalogContext';

export interface ResolvedCartItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  lineSubtotal: number;
  lineSavings: number;
}

export interface PendingCheckoutState {
  shipping: ShippingDetails;
  paymentMethod?: PaymentMethodCode;
  orderIntent?: CreatePaymentOrderResponse;
  failureReason?: string;
}

interface CartContextValue {
  entries: CartEntry[];
  items: ResolvedCartItem[];
  itemCount: number;
  subtotal: number;
  discountTotal: number;
  shippingFee: number;
  freeShippingThreshold: number;
  freeShippingRemaining: number;
  total: number;
  pendingCheckout: PendingCheckoutState | null;
  setPendingCheckout: (state: PendingCheckoutState | null) => void;
  addToCart: (productId: string, quantity?: number) => boolean;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getItemQuantity: (productId: string) => number;
}

const FREE_SHIPPING_THRESHOLD = 150;
const FLAT_SHIPPING_FEE = 12;

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { products, getProductById } = useCatalog();
  const { firebaseUser, isVerifiedFirebaseUser } = useAuth();

  const [entries, setEntries] = useState<CartEntry[]>(() =>
    readStorage<CartEntry[]>(STORAGE_KEYS.CART, [])
  );
  const [pendingCheckout, setPendingCheckout] = useState<PendingCheckoutState | null>(null);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CART, entries);
  }, [entries]);

  // Load Firestore cart for verified Firebase user
  useEffect(() => {
    if (!isVerifiedFirebaseUser || !firebaseUser) return;
    let active = true;
    (async () => {
      const path = `carts/${firebaseUser.uid}/items`;
      try {
        const snap = await getDocs(collection(db, 'carts', firebaseUser.uid, 'items'));
        if (!active || snap.empty) return;
        const remoteEntries: CartEntry[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            productId: String(data.productId || d.id),
            quantity: Number(data.quantity || 1),
          };
        });
        setEntries((prev) => {
          const merged = new Map<string, number>();
          for (const item of remoteEntries) merged.set(item.productId, item.quantity);
          for (const item of prev) {
            if (!merged.has(item.productId)) merged.set(item.productId, item.quantity);
          }
          return Array.from(merged.entries()).map(([productId, quantity]) => ({
            productId,
            quantity,
          }));
        });
      } catch (err) {
        console.warn('Cart sync load warning:', err);
        void path;
      }
    })();
    return () => {
      active = false;
    };
  }, [isVerifiedFirebaseUser, firebaseUser]);

  const syncCartItemToFirestore = useCallback(
    async (productId: string, quantity: number) => {
      if (!isVerifiedFirebaseUser || !firebaseUser) return;
      const cleanId = productId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80);
      const path = `carts/${firebaseUser.uid}/items/${cleanId}`;
      try {
        if (quantity <= 0) {
          await deleteDoc(doc(db, 'carts', firebaseUser.uid, 'items', cleanId));
        } else {
          await setDoc(doc(db, 'carts', firebaseUser.uid, 'items', cleanId), {
            userId: firebaseUser.uid,
            productId: cleanId,
            quantity: Math.min(Math.max(1, quantity), 99),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [isVerifiedFirebaseUser, firebaseUser]
  );

  const addToCart = useCallback(
    (productId: string, quantity = 1): boolean => {
      const product = getProductById(productId);
      if (!product || product.availability === 'Out of Stock' || quantity <= 0) {
        return false;
      }

      let resultingQty = quantity;
      setEntries((prev) => {
        const existing = prev.find((item) => item.productId === productId);
        if (existing) {
          resultingQty = Math.min(existing.quantity + quantity, Math.max(product.stockCount, 1), 25);
          return prev.map((item) =>
            item.productId === productId ? { ...item, quantity: resultingQty } : item
          );
        }
        resultingQty = Math.min(quantity, Math.max(product.stockCount, 1), 25);
        return [...prev, { productId, quantity: resultingQty }];
      });

      void syncCartItemToFirestore(productId, resultingQty);
      return true;
    },
    [getProductById, syncCartItemToFirestore]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      setEntries((prev) => prev.filter((item) => item.productId !== productId));
      void syncCartItemToFirestore(productId, 0);
    },
    [syncCartItemToFirestore]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        setEntries((prev) => prev.filter((item) => item.productId !== productId));
        void syncCartItemToFirestore(productId, 0);
        return;
      }

      const product = getProductById(productId);
      const maxAllowed = product ? Math.min(Math.max(product.stockCount, 1), 25) : 25;
      const clamped = Math.min(quantity, maxAllowed);

      setEntries((prev) =>
        prev.map((item) => (item.productId === productId ? { ...item, quantity: clamped } : item))
      );
      void syncCartItemToFirestore(productId, clamped);
    },
    [getProductById, syncCartItemToFirestore]
  );

  const clearCart = useCallback(() => {
    const current = [...entries];
    setEntries([]);
    for (const item of current) {
      void syncCartItemToFirestore(item.productId, 0);
    }
  }, [entries, syncCartItemToFirestore]);

  const getItemQuantity = useCallback(
    (productId: string) => entries.find((item) => item.productId === productId)?.quantity ?? 0,
    [entries]
  );

  const items = useMemo<ResolvedCartItem[]>(() => {
    return entries
      .map((entry) => {
        const product = products.find((p) => p.id === entry.productId);
        if (!product) return null;
        const unitPrice = getEffectivePrice(product);
        const lineSavings = Math.max(0, (product.price - unitPrice) * entry.quantity);
        return {
          product,
          quantity: entry.quantity,
          unitPrice,
          lineSubtotal: Number((unitPrice * entry.quantity).toFixed(2)),
          lineSavings: Number(lineSavings.toFixed(2)),
        };
      })
      .filter((item): item is ResolvedCartItem => item !== null);
  }, [entries, products]);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => Number(items.reduce((sum, item) => sum + item.lineSubtotal, 0).toFixed(2)),
    [items]
  );

  const discountTotal = useMemo(
    () => Number(items.reduce((sum, item) => sum + item.lineSavings, 0).toFixed(2)),
    [items]
  );

  const shippingFee = useMemo(() => {
    if (items.length === 0) return 0;
    return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  }, [items.length, subtotal]);

  const freeShippingRemaining = useMemo(
    () => Math.max(0, Number((FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2))),
    [subtotal]
  );

  const total = Number((subtotal + shippingFee).toFixed(2));

  const value = useMemo(
    () => ({
      entries,
      items,
      itemCount,
      subtotal,
      discountTotal,
      shippingFee,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      freeShippingRemaining,
      total,
      pendingCheckout,
      setPendingCheckout,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getItemQuantity,
    }),
    [
      entries,
      items,
      itemCount,
      subtotal,
      discountTotal,
      shippingFee,
      freeShippingRemaining,
      total,
      pendingCheckout,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getItemQuantity,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
