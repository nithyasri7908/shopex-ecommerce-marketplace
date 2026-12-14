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
import type { Product } from '../types';
import { readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage';
import { useAuth } from './AuthContext';
import { useCatalog } from './CatalogContext';

interface WishlistContextValue {
  wishlistIds: string[];
  wishlistProducts: Product[];
  wishlistCount: number;
  isInWishlist: (productId: string) => boolean;
  addToWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  toggleWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { products } = useCatalog();
  const { firebaseUser, isVerifiedFirebaseUser } = useAuth();

  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.WISHLIST, [])
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.WISHLIST, wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    if (!isVerifiedFirebaseUser || !firebaseUser) return;
    let active = true;
    (async () => {
      try {
        const snap = await getDocs(collection(db, 'wishlists', firebaseUser.uid, 'items'));
        if (!active || snap.empty) return;
        const remoteIds = snap.docs.map((d) => String(d.data().productId || d.id));
        setWishlistIds((prev) => Array.from(new Set([...remoteIds, ...prev])));
      } catch (err) {
        console.warn('Wishlist sync load warning:', err);
      }
    })();
    return () => {
      active = false;
    };
  }, [isVerifiedFirebaseUser, firebaseUser]);

  const syncWishlistToFirestore = useCallback(
    async (productId: string, add: boolean) => {
      if (!isVerifiedFirebaseUser || !firebaseUser) return;
      const cleanId = productId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80);
      const path = `wishlists/${firebaseUser.uid}/items/${cleanId}`;
      try {
        if (add) {
          await setDoc(doc(db, 'wishlists', firebaseUser.uid, 'items', cleanId), {
            userId: firebaseUser.uid,
            productId: cleanId,
            addedAt: serverTimestamp(),
          });
        } else {
          await deleteDoc(doc(db, 'wishlists', firebaseUser.uid, 'items', cleanId));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [isVerifiedFirebaseUser, firebaseUser]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const addToWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
      void syncWishlistToFirestore(productId, true);
    },
    [syncWishlistToFirestore]
  );

  const removeFromWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => prev.filter((id) => id !== productId));
      void syncWishlistToFirestore(productId, false);
    },
    [syncWishlistToFirestore]
  );

  const toggleWishlist = useCallback(
    (productId: string): boolean => {
      const exists = wishlistIds.includes(productId);
      setWishlistIds((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId]
      );
      void syncWishlistToFirestore(productId, !exists);
      return !exists;
    },
    [wishlistIds, syncWishlistToFirestore]
  );

  const clearWishlist = useCallback(() => {
    const current = [...wishlistIds];
    setWishlistIds([]);
    for (const id of current) {
      void syncWishlistToFirestore(id, false);
    }
  }, [wishlistIds, syncWishlistToFirestore]);

  const wishlistProducts = useMemo(
    () =>
      wishlistIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => p !== undefined),
    [wishlistIds, products]
  );

  const value = useMemo(
    () => ({
      wishlistIds,
      wishlistProducts,
      wishlistCount: wishlistProducts.length,
      isInWishlist,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      clearWishlist,
    }),
    [
      wishlistIds,
      wishlistProducts,
      isInWishlist,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      clearWishlist,
    ]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return ctx;
}
