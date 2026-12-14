import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { FilterSidebar, type ProductFiltersState } from '../components/FilterSidebar';
import { ProductCard } from '../components/ProductCard';
import { SearchBar } from '../components/SearchBar';
import { useCatalog } from '../context/CatalogContext';
import type { SortOption } from '../types';
import { getEffectivePrice } from '../utils/format';

const PAGE_SIZE = 24;

const DEFAULT_FILTERS: ProductFiltersState = {
  category: 'all',
  subcategory: 'all',
  brand: 'all',
  minPrice: '',
  maxPrice: '',
  minRating: 0,
  inStockOnly: false,
};

export default function Products() {
  const { products, categories } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);

  const initialCategory = searchParams.get('category') || 'all';
  const initialSubcategory = searchParams.get('subcategory') || 'all';
  const initialBrand = searchParams.get('brand') || 'all';
  const initialQuery = searchParams.get('q') || '';
  const initialSort = (searchParams.get('sort') as SortOption) || 'popularity';
  const discountedOnly = searchParams.get('discounted') === 'true';

  const [query, setQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);
  const [filters, setFilters] = useState<ProductFiltersState>({
    ...DEFAULT_FILTERS,
    category: initialCategory,
    subcategory: initialSubcategory,
    brand: initialBrand,
  });

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'all';
    const paramSub = searchParams.get('subcategory') || 'all';
    const paramBrand = searchParams.get('brand') || 'all';
    const paramQuery = searchParams.get('q') || '';
    const paramSort = (searchParams.get('sort') as SortOption) || 'popularity';
    setFilters((prev) => ({
      ...prev,
      category: paramCat,
      subcategory: paramSub,
      brand: paramBrand,
    }));
    setQuery(paramQuery);
    setSortBy(paramSort);
    setPage(1);
  }, [searchParams]);

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    setPage(1);
    const nextParams = new URLSearchParams(searchParams);
    if (nextQuery.trim()) {
      nextParams.set('q', nextQuery);
    } else {
      nextParams.delete('q');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleFiltersChange = (nextFilters: ProductFiltersState) => {
    setFilters(nextFilters);
    setPage(1);
    const nextParams = new URLSearchParams(searchParams);
    if (nextFilters.category !== 'all') {
      nextParams.set('category', nextFilters.category);
    } else {
      nextParams.delete('category');
    }
    if (nextFilters.subcategory !== 'all') {
      nextParams.set('subcategory', nextFilters.subcategory);
    } else {
      nextParams.delete('subcategory');
    }
    if (nextFilters.brand !== 'all') {
      nextParams.set('brand', nextFilters.brand);
    } else {
      nextParams.delete('brand');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleSortChange = (nextSort: SortOption) => {
    setSortBy(nextSort);
    setPage(1);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('sort', nextSort);
    setSearchParams(nextParams, { replace: true });
  };

  const handleResetAll = () => {
    setFilters(DEFAULT_FILTERS);
    setQuery('');
    setSortBy('popularity');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = filters.minPrice !== '' ? Number(filters.minPrice) : null;
    const max = filters.maxPrice !== '' ? Number(filters.maxPrice) : null;

    const matching = products.filter((product) => {
      if (filters.category !== 'all' && product.categorySlug !== filters.category) {
        return false;
      }
      if (filters.subcategory !== 'all' && product.subcategory !== filters.subcategory) {
        return false;
      }
      if (filters.brand !== 'all' && product.brand !== filters.brand) {
        return false;
      }
      if (discountedOnly && !(product.discountPrice && product.discountPrice < product.price)) {
        return false;
      }
      if (filters.inStockOnly && product.availability === 'Out of Stock') {
        return false;
      }
      if (filters.minRating > 0 && product.rating < filters.minRating) {
        return false;
      }

      const price = getEffectivePrice(product);
      if (min !== null && !Number.isNaN(min) && price < min) return false;
      if (max !== null && !Number.isNaN(max) && price > max) return false;

      if (q) {
        const haystack =
          `${product.name} ${product.brand} ${product.category} ${product.subcategory} ${product.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...matching].sort((a, b) => {
      if (sortBy === 'price-asc') return getEffectivePrice(a) - getEffectivePrice(b);
      if (sortBy === 'price-desc') return getEffectivePrice(b) - getEffectivePrice(a);
      if (sortBy === 'rating-desc') return b.rating - a.rating || b.reviewCount - a.reviewCount;
      if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
      return b.popularity - a.popularity;
    });
  }, [products, filters, query, sortBy, discountedOnly]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, currentPage]);

  const activeCategoryName =
    filters.category === 'all'
      ? 'All Products'
      : categories.find((c) => c.id === filters.category)?.name ?? 'Products';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              SHOPNEX Marketplace · Demo Catalog
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B192C]">
              {discountedOnly ? 'Special Offers' : activeCategoryName}
            </h1>
            <p className="mt-1 text-sm text-slate-600 tabular-nums">
              Showing {filteredProducts.length} of {products.length} items
              {filters.brand !== 'all' ? ` · Brand: ${filters.brand}` : ''}
              {filters.subcategory !== 'all' ? ` · ${filters.subcategory}` : ''}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="w-full sm:w-72">
              <SearchBar
                value={query}
                onChange={handleQueryChange}
                placeholder="Search products, brands..."
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-products" className="sr-only">
                Sort products
              </label>
              <select
                id="sort-products"
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value as SortOption)}
                className="h-11 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
              >
                <option value="popularity">Sort: Popularity</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Highest Rated</option>
                <option value="newest">Newest Arrivals</option>
              </select>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>Filters</span>
              </button>
            </div>
          </div>
        </div>

        {(discountedOnly || filters.brand !== 'all' || filters.subcategory !== 'all') && (
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span>Active URL filter applied.</span>
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Reset all filters
            </button>
          </div>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {mobileFiltersOpen && (
          <div className="lg:hidden">
            <FilterSidebar
              filters={filters}
              onChange={handleFiltersChange}
              onReset={handleResetAll}
              totalMatching={filteredProducts.length}
            />
          </div>
        )}

        <div className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24">
            <FilterSidebar
              filters={filters}
              onChange={handleFiltersChange}
              onReset={handleResetAll}
              totalMatching={filteredProducts.length}
            />
          </div>
        </div>

        <div className="lg:col-span-9">
          {paginatedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                No matching products found
              </h2>
              <p className="mt-2 max-w-md text-sm text-slate-600">
                Try broadening your price bounds, clearing the search term, or switching categories.
              </p>
              <button
                type="button"
                onClick={handleResetAll}
                className="mt-6 h-10 rounded-lg bg-[#0B192C] px-5 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-between border-t border-slate-200 pt-6">
                  <p className="text-xs text-slate-600 tabular-nums">
                    Page {currentPage} of {totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => {
                        setPage((p) => Math.max(1, p - 1));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => {
                        setPage((p) => Math.min(totalPages, p + 1));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
