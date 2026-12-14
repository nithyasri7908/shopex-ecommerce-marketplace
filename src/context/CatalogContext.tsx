import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { CATEGORIES as BUNDLED_CATEGORIES } from '../data/categories';
import { FEATURED_BRANDS, PRODUCTS as BUNDLED_PRODUCTS } from '../data/products';
import { apiClient } from '../services/apiClient';
import type { Category, Product } from '../types';

interface CatalogContextValue {
  products: Product[];
  categories: Category[];
  brands: string[];
  featuredBrands: string[];
  isRefreshing: boolean;
  refreshCatalog: () => Promise<void>;
  getProductById: (id: string) => Product | undefined;
  getProductBySlug: (slug: string) => Product | undefined;
  getCategoryById: (id: string) => Category | undefined;
}

const CatalogContext = createContext<CatalogContextValue | undefined>(undefined);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(BUNDLED_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(BUNDLED_CATEGORIES);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshCatalog = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        apiClient.getProducts(),
        apiClient.getCategories(),
      ]);
      if (Array.isArray(prodRes.products) && prodRes.products.length > 0) {
        setProducts(prodRes.products);
      }
      if (Array.isArray(catRes.categories) && catRes.categories.length > 0) {
        setCategories(catRes.categories);
      }
    } catch {
      // Keep bundled catalog if backend is unavailable in static preview mode
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  const brands = useMemo(() => {
    return Array.from(new Set(products.map((p) => p.brand))).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [products]);

  const getProductById = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products]
  );

  const getProductBySlug = useCallback(
    (slug: string) => products.find((p) => p.slug === slug || p.id === slug),
    [products]
  );

  const getCategoryById = useCallback(
    (id: string) => categories.find((c) => c.id === id),
    [categories]
  );

  const value = useMemo(
    () => ({
      products,
      categories,
      brands,
      featuredBrands: FEATURED_BRANDS,
      isRefreshing,
      refreshCatalog,
      getProductById,
      getProductBySlug,
      getCategoryById,
    }),
    [
      products,
      categories,
      brands,
      isRefreshing,
      refreshCatalog,
      getProductById,
      getProductBySlug,
      getCategoryById,
    ]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used within a CatalogProvider');
  }
  return ctx;
}
