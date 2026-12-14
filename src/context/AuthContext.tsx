import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { PRODUCTS } from '../data/products';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { apiClient } from '../services/apiClient';
import type { Order, User, UserPreferences } from '../types';
import { readStorage, removeStorage, STORAGE_KEYS, writeStorage } from '../utils/storage';

interface StoredUserRecord extends User {
  passwordHash: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  authReady: boolean;
  isAuthenticated: boolean;
  isVerifiedFirebaseUser: boolean;
  isAdmin: boolean;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  preferences: UserPreferences;
  orders: Order[];
  signInWithGoogle: () => Promise<AuthResult>;
  login: (email: string, password: string) => AuthResult;
  loginAsDemoUser: () => void;
  register: (name: string, email: string, password: string) => AuthResult;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  updateProfile: (
    updates: Partial<Pick<User, 'name' | 'phone' | 'address' | 'city' | 'state' | 'postalCode'>>
  ) => Promise<void>;
  updatePreferences: (updates: Partial<UserPreferences>) => void;
  saveVerifiedOrder: (order: Order) => Promise<void>;
  getOrderByReference: (reference: string) => Order | undefined;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  newsletterSubscribed: false,
  defaultSort: 'popularity',
  shippingUpdates: true,
};

const DEMO_USER: StoredUserRecord = {
  id: 'demo-user-01',
  name: 'Alex Morgan',
  email: 'alex.morgan@shopnex.demo',
  phone: '+1 (415) 555-0194',
  address: '420 Market Street, Suite 310',
  city: 'San Francisco',
  state: 'California',
  postalCode: '94105',
  createdAt: '2026-09-12T10:00:00.000Z',
  authProvider: 'simulated-demo',
  isDemoAccount: true,
  passwordHash: 'demo1234',
};

const INITIAL_DEMO_ORDERS: Order[] = [
  {
    id: 'ord-seed-1041',
    reference: 'SNX-2026-1041',
    userId: DEMO_USER.id,
    createdAt: '2026-11-18T14:22:00.000Z',
    status: 'Delivered',
    paymentStatus: 'Successful',
    paymentMethod: 'upi',
    paymentMethodLabel: 'UPI (Razorpay Test Mode)',
    paymentReference: 'pay_test_seed_1041',
    razorpayOrderId: 'order_test_seed_1041',
    razorpayPaymentId: 'pay_test_seed_1041',
    isTestTransaction: true,
    items: [
      {
        productId: PRODUCTS[0].id,
        name: PRODUCTS[0].name,
        brand: PRODUCTS[0].brand,
        image: PRODUCTS[0].image,
        originalPrice: PRODUCTS[0].price,
        unitPrice: PRODUCTS[0].discountPrice ?? PRODUCTS[0].price,
        quantity: 1,
      },
      {
        productId: PRODUCTS[14].id,
        name: PRODUCTS[14].name,
        brand: PRODUCTS[14].brand,
        image: PRODUCTS[14].image,
        originalPrice: PRODUCTS[14].price,
        unitPrice: PRODUCTS[14].discountPrice ?? PRODUCTS[14].price,
        quantity: 1,
      },
    ],
    subtotal: 988.0,
    discountTotal: 160.0,
    shippingFee: 0,
    total: 988.0,
    shipping: {
      fullName: DEMO_USER.name,
      email: DEMO_USER.email,
      phone: DEMO_USER.phone || '',
      address: DEMO_USER.address || '',
      city: DEMO_USER.city || '',
      state: DEMO_USER.state || 'California',
      postalCode: DEMO_USER.postalCode || '',
    },
    trackingSteps: [
      { label: 'Order Placed', timestamp: '2026-11-18T14:22:00.000Z', completed: true },
      { label: 'Payment Signature Verified', timestamp: '2026-11-18T14:22:08.000Z', completed: true },
      { label: 'Shipped via Express Courier', timestamp: '2026-11-19T08:15:00.000Z', completed: true },
      { label: 'Delivered', timestamp: '2026-11-21T16:10:00.000Z', completed: true },
    ],
  },
  {
    id: 'ord-seed-1089',
    reference: 'SNX-2026-1089',
    userId: DEMO_USER.id,
    createdAt: '2026-12-03T09:15:00.000Z',
    status: 'Shipped',
    paymentStatus: 'Successful',
    paymentMethod: 'credit_card',
    paymentMethodLabel: 'Credit Card (Razorpay Test Mode)',
    paymentReference: 'pay_test_seed_1089',
    razorpayOrderId: 'order_test_seed_1089',
    razorpayPaymentId: 'pay_test_seed_1089',
    isTestTransaction: true,
    items: [
      {
        productId: PRODUCTS[7].id,
        name: PRODUCTS[7].name,
        brand: PRODUCTS[7].brand,
        image: PRODUCTS[7].image,
        originalPrice: PRODUCTS[7].price,
        unitPrice: PRODUCTS[7].discountPrice ?? PRODUCTS[7].price,
        quantity: 1,
      },
    ],
    subtotal: 1599.0,
    discountTotal: 200.0,
    shippingFee: 0,
    total: 1599.0,
    shipping: {
      fullName: DEMO_USER.name,
      email: DEMO_USER.email,
      phone: DEMO_USER.phone || '',
      address: DEMO_USER.address || '',
      city: DEMO_USER.city || '',
      state: DEMO_USER.state || 'California',
      postalCode: DEMO_USER.postalCode || '',
    },
    trackingSteps: [
      { label: 'Order Placed', timestamp: '2026-12-03T09:15:00.000Z', completed: true },
      { label: 'Payment Signature Verified', timestamp: '2026-12-03T09:15:07.000Z', completed: true },
      { label: 'Shipped', timestamp: '2026-12-04T11:30:00.000Z', completed: true },
    ],
  },
];

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function sanitizeUser(record: StoredUserRecord): User {
  const { passwordHash: _ignored, ...safeUser } = record;
  return safeUser;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Admin session token is held strictly in React state (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [demoUserSession, setDemoUserSession] = useState<User | null>(() => {
    const saved = readStorage<User | null>(STORAGE_KEYS.AUTH_USER, null);
    return saved?.authProvider === 'simulated-demo' ? saved : null;
  });

  const [firebaseProfile, setFirebaseProfile] = useState<User | null>(null);

  const [usersDb, setUsersDb] = useState<StoredUserRecord[]>(() => {
    const existing = readStorage<StoredUserRecord[]>(STORAGE_KEYS.USERS_DB, []);
    if (!existing.some((u) => u.email === DEMO_USER.email)) {
      return [DEMO_USER, ...existing];
    }
    return existing;
  });

  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    readStorage<UserPreferences>(STORAGE_KEYS.PREFERENCES, DEFAULT_PREFERENCES)
  );

  const [allOrders, setAllOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(STORAGE_KEYS.ORDERS, INITIAL_DEMO_ORDERS)
  );

  // Sync Firebase Auth state & load user profile + orders from Firestore when verified
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);

      if (!fbUser) {
        setFirebaseProfile(null);
        setAuthReady(true);
        return;
      }

      const email = fbUser.email || '';
      const isBootstrapAdmin =
        fbUser.emailVerified && email.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase();

      const fallbackProfile: User = {
        id: fbUser.uid,
        name: fbUser.displayName || email.split('@')[0] || 'SHOPNEX Member',
        email,
        createdAt: new Date().toISOString(),
        authProvider: 'firebase-google',
        isAdmin: isBootstrapAdmin,
        isDemoAccount: false,
      };

      if (fbUser.emailVerified) {
        const userDocPath = `users/${fbUser.uid}`;
        try {
          const userRef = doc(db, 'users', fbUser.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const data = snap.data() as Record<string, unknown>;
            setFirebaseProfile({
              id: fbUser.uid,
              name: (typeof data.name === 'string' && data.name) || fallbackProfile.name,
              email: (typeof data.email === 'string' && data.email) || email,
              phone: typeof data.phone === 'string' ? data.phone : undefined,
              address: typeof data.address === 'string' ? data.address : undefined,
              city: typeof data.city === 'string' ? data.city : undefined,
              state: typeof data.state === 'string' ? data.state : undefined,
              postalCode: typeof data.postalCode === 'string' ? data.postalCode : undefined,
              createdAt: fallbackProfile.createdAt,
              authProvider: 'firebase-google',
              isAdmin: isBootstrapAdmin,
              isDemoAccount: false,
            });
          } else {
            await setDoc(userRef, {
              uid: fbUser.uid,
              name: fallbackProfile.name.slice(0, 120),
              email: email.slice(0, 180),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            setFirebaseProfile(fallbackProfile);
          }

          // Check admin doc in Firestore as well if not bootstrap email
          if (!isBootstrapAdmin) {
            try {
              const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
              if (adminSnap.exists()) {
                setFirebaseProfile((prev) => (prev ? { ...prev, isAdmin: true } : prev));
              }
            } catch {
              // Non-admins cannot list/read unrelated admin docs; ignore safely
            }
          }

          // Load user's Firestore orders
          try {
            const ordersQuery = query(
              collection(db, 'orders'),
              where('userId', '==', fbUser.uid),
              orderBy('createdAt', 'desc')
            );
            const ordersSnap = await getDocs(ordersQuery);
            const loadedOrders: Order[] = [];

            for (const docSnap of ordersSnap.docs) {
              const d = docSnap.data() as Record<string, unknown>;
              const itemsSnap = await getDocs(collection(db, 'orders', docSnap.id, 'items'));
              const loadedItems: Order['items'] = itemsSnap.docs.map((itemDoc) => {
                const it = itemDoc.data() as Record<string, unknown>;
                const matched = PRODUCTS.find((p) => p.id === it.productId);
                return {
                  productId: String(it.productId || ''),
                  name: String(it.name || 'Item'),
                  brand: String(it.brand || 'SHOPNEX'),
                  image: matched?.image || '',
                  originalPrice: matched?.price || Number(it.unitPrice || 0),
                  unitPrice: Number(it.unitPrice || 0),
                  quantity: Number(it.quantity || 1),
                };
              });

              const createdIso =
                d.createdAt && typeof (d.createdAt as { toDate?: () => Date }).toDate === 'function'
                  ? (d.createdAt as { toDate: () => Date }).toDate().toISOString()
                  : new Date().toISOString();

              loadedOrders.push({
                id: docSnap.id,
                reference: String(d.reference || docSnap.id),
                userId: String(d.userId || fbUser.uid),
                createdAt: createdIso,
                status: (d.status as Order['status']) || 'Confirmed',
                paymentStatus: (d.paymentStatus as Order['paymentStatus']) || 'Successful',
                paymentMethod: 'upi',
                paymentMethodLabel: String(d.paymentMethod || 'Razorpay'),
                paymentReference: String(d.paymentReference || ''),
                razorpayOrderId: typeof d.razorpayOrderId === 'string' ? d.razorpayOrderId : undefined,
                isTestTransaction: String(d.paymentMethod || '').includes('Test'),
                items: loadedItems,
                subtotal: Number(d.subtotal || 0),
                discountTotal: Number(d.discountTotal || 0),
                shippingFee: Number(d.shippingFee || 0),
                total: Number(d.total || 0),
                shipping: {
                  fullName: String(d.customerName || fallbackProfile.name),
                  email: String(d.customerEmail || email),
                  phone: '',
                  address: '',
                  city: String(d.shippingCity || ''),
                  state: String(d.shippingState || ''),
                  postalCode: String(d.shippingPostalCode || ''),
                },
                trackingSteps: [
                  { label: 'Order Placed', timestamp: createdIso, completed: true },
                  {
                    label: String(d.status || 'Confirmed'),
                    timestamp: createdIso,
                    completed: true,
                  },
                ],
              });
            }

            if (loadedOrders.length > 0) {
              setAllOrders((prev) => {
                const map = new Map<string, Order>();
                for (const o of loadedOrders) map.set(o.reference, o);
                for (const o of prev) {
                  if (!map.has(o.reference)) map.set(o.reference, o);
                }
                return Array.from(map.values());
              });
            }
          } catch {
            // Index or empty collection handled smoothly
          }
        } catch (err) {
          console.warn('Firestore profile load warning:', err);
          setFirebaseProfile(fallbackProfile);
        }
      } else {
        setFirebaseProfile(fallbackProfile);
      }

      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (demoUserSession) {
      writeStorage(STORAGE_KEYS.AUTH_USER, demoUserSession);
    } else {
      removeStorage(STORAGE_KEYS.AUTH_USER);
    }
  }, [demoUserSession]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.USERS_DB, usersDb);
  }, [usersDb]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PREFERENCES, preferences);
  }, [preferences]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ORDERS, allOrders);
  }, [allOrders]);

  const user = firebaseProfile || demoUserSession;
  const isVerifiedFirebaseUser = Boolean(firebaseUser && firebaseUser.emailVerified);
  const isAdmin = Boolean(
    adminToken ||
      firebaseProfile?.isAdmin ||
      (firebaseUser?.emailVerified &&
        firebaseUser.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase())
  );

  const signInWithGoogle = useCallback(async (): Promise<AuthResult> => {
    try {
      await signInWithPopup(auth, googleProvider);
      setDemoUserSession(null);
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In was cancelled.';
      return { ok: false, error: msg };
    }
  }, []);

  const login = useCallback(
    (email: string, password: string): AuthResult => {
      const normalized = email.trim().toLowerCase();
      const match = usersDb.find((u) => u.email.toLowerCase() === normalized);
      if (!match) {
        return { ok: false, error: 'No simulated demo account found for that email address.' };
      }
      if (match.passwordHash !== password) {
        return { ok: false, error: 'Incorrect password. Try again or use Demo Account Sign-In.' };
      }
      setDemoUserSession(sanitizeUser(match));
      return { ok: true };
    },
    [usersDb]
  );

  const loginAsDemoUser = useCallback(() => {
    setDemoUserSession(sanitizeUser(DEMO_USER));
  }, []);

  const register = useCallback(
    (name: string, email: string, password: string): AuthResult => {
      const normalized = email.trim().toLowerCase();
      if (usersDb.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'A demo account with this email already exists in this browser.' };
      }

      const newRecord: StoredUserRecord = {
        id: `demo-${Date.now()}`,
        name: name.trim(),
        email: normalized,
        createdAt: new Date().toISOString(),
        authProvider: 'simulated-demo',
        isDemoAccount: true,
        passwordHash: password,
      };

      setUsersDb((prev) => [newRecord, ...prev]);
      setDemoUserSession(sanitizeUser(newRecord));
      return { ok: true };
    },
    [usersDb]
  );

  const logout = useCallback(async () => {
    setDemoUserSession(null);
    setAdminToken(null);
    if (auth.currentUser) {
      await signOut(auth);
    }
    setFirebaseProfile(null);
  }, []);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    if (!auth.currentUser) return null;
    try {
      return await auth.currentUser.getIdToken();
    } catch {
      return null;
    }
  }, []);

  const updateProfile = useCallback(
    async (
      updates: Partial<Pick<User, 'name' | 'phone' | 'address' | 'city' | 'state' | 'postalCode'>>
    ) => {
      if (firebaseUser && firebaseUser.emailVerified) {
        const path = `users/${firebaseUser.uid}`;
        const payload: Record<string, unknown> = {
          updatedAt: serverTimestamp(),
        };
        if (typeof updates.name === 'string' && updates.name.trim()) {
          payload.name = updates.name.trim().slice(0, 120);
        }
        if (typeof updates.phone === 'string') payload.phone = updates.phone.trim().slice(0, 32);
        if (typeof updates.address === 'string') payload.address = updates.address.trim().slice(0, 240);
        if (typeof updates.city === 'string') payload.city = updates.city.trim().slice(0, 100);
        if (typeof updates.state === 'string') payload.state = updates.state.trim().slice(0, 100);
        if (typeof updates.postalCode === 'string')
          payload.postalCode = updates.postalCode.trim().slice(0, 24);

        try {
          await updateDoc(doc(db, 'users', firebaseUser.uid), payload);
          setFirebaseProfile((prev) => (prev ? { ...prev, ...updates } : prev));
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
        return;
      }

      setDemoUserSession((prev) => {
        if (!prev) return prev;
        const nextUser = { ...prev, ...updates };
        setUsersDb((dbList) =>
          dbList.map((u) => (u.id === prev.id ? { ...u, ...updates } : u))
        );
        return nextUser;
      });
    },
    [firebaseUser]
  );

  const updatePreferences = useCallback((updates: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...updates }));
  }, []);

  const saveVerifiedOrder = useCallback(
    async (order: Order) => {
      setAllOrders((prev) => {
        const filtered = prev.filter((o) => o.reference !== order.reference);
        return [order, ...filtered];
      });

      // Persist to Firestore if authenticated with verified Firebase user
      if (firebaseUser && firebaseUser.emailVerified && order.userId === firebaseUser.uid) {
        const orderDocId = order.reference.replace(/[^a-zA-Z0-9_-]/g, '-');
        const orderPath = `orders/${orderDocId}`;
        try {
          const orderPayload: Record<string, unknown> = {
            reference: order.reference.slice(0, 64),
            userId: firebaseUser.uid,
            customerEmail: order.shipping.email.slice(0, 180),
            customerName: order.shipping.fullName.slice(0, 120),
            status: order.status,
            paymentStatus: order.paymentStatus,
            paymentMethod: order.paymentMethodLabel.slice(0, 64),
            paymentReference: order.paymentReference.slice(0, 128),
            subtotal: order.subtotal,
            discountTotal: order.discountTotal,
            shippingFee: order.shippingFee,
            total: order.total,
            itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (order.razorpayOrderId) {
            orderPayload.razorpayOrderId = order.razorpayOrderId.slice(0, 128);
          }
          if (order.shipping.city) {
            orderPayload.shippingCity = order.shipping.city.slice(0, 100);
          }
          if (order.shipping.state) {
            orderPayload.shippingState = order.shipping.state.slice(0, 100);
          }
          if (order.shipping.postalCode) {
            orderPayload.shippingPostalCode = order.shipping.postalCode.slice(0, 24);
          }

          await setDoc(doc(db, 'orders', orderDocId), orderPayload);

          for (const item of order.items) {
            const itemDocId = item.productId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80);
            await setDoc(doc(db, 'orders', orderDocId, 'items', itemDocId), {
              productId: item.productId.slice(0, 80),
              name: item.name.slice(0, 180),
              brand: item.brand.slice(0, 100),
              unitPrice: item.unitPrice,
              quantity: Math.min(Math.max(1, item.quantity), 99),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, orderPath);
        }
      }
    },
    [firebaseUser]
  );

  // Sync server orders for verified user once ready
  useEffect(() => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    let active = true;
    (async () => {
      try {
        const token = await firebaseUser.getIdToken();
        const res = await apiClient.getMyOrders(token);
        if (!active || !res.orders.length) return;
        setAllOrders((prev) => {
          const map = new Map<string, Order>();
          for (const o of res.orders) map.set(o.reference, o);
          for (const o of prev) {
            if (!map.has(o.reference)) map.set(o.reference, o);
          }
          return Array.from(map.values());
        });
      } catch {
        // Optional sync
      }
    })();
    return () => {
      active = false;
    };
  }, [firebaseUser]);

  const orders = useMemo(() => {
    if (!user) {
      return allOrders.filter((o) => o.userId === 'guest');
    }
    return allOrders.filter((o) => o.userId === user.id || o.userId === 'guest');
  }, [allOrders, user]);

  const getOrderByReference = useCallback(
    (reference: string) => allOrders.find((o) => o.reference === reference),
    [allOrders]
  );

  const value = useMemo(
    () => ({
      user,
      firebaseUser,
      authReady,
      isAuthenticated: Boolean(user),
      isVerifiedFirebaseUser,
      isAdmin,
      adminToken,
      setAdminToken,
      preferences,
      orders,
      signInWithGoogle,
      login,
      loginAsDemoUser,
      register,
      logout,
      getIdToken,
      updateProfile,
      updatePreferences,
      saveVerifiedOrder,
      getOrderByReference,
    }),
    [
      user,
      firebaseUser,
      authReady,
      isVerifiedFirebaseUser,
      isAdmin,
      adminToken,
      preferences,
      orders,
      signInWithGoogle,
      login,
      loginAsDemoUser,
      register,
      logout,
      getIdToken,
      updateProfile,
      updatePreferences,
      saveVerifiedOrder,
      getOrderByReference,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
