import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductImage } from '../components/ProductImage';
import { useCatalog } from '../context/CatalogContext';

export default function Categories() {
  const { categories, products } = useCatalog();

  const countByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) {
      map[p.categorySlug] = (map[p.categorySlug] ?? 0) + 1;
    }
    return map;
  }, [products]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Department Directory
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B192C] sm:text-4xl">
            All {categories.length} Marketplace Categories
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Jump straight into any department or subcategory across {products.length} curated demo products.
          </p>
        </div>
        <Link
          to="/products"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0B192C] px-5 text-sm font-semibold text-white hover:bg-blue-600 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <span>Browse All Products</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
          >
            <Link
              to={`/products?category=${cat.id}`}
              className="aspect-[4/3] w-full overflow-hidden bg-slate-100 block"
            >
              <ProductImage src={cat.image} alt={cat.name} />
            </Link>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to={`/products?category=${cat.id}`}
                    className="font-display text-base font-bold text-[#0B192C] hover:text-blue-600 transition-colors"
                  >
                    {cat.name}
                  </Link>
                  <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums shrink-0">
                    {countByCategory[cat.id] ?? 0}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
                  {cat.description}
                </p>

                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {cat.subcategories.map((sub) => (
                    <Link
                      key={sub}
                      to={`/products?category=${cat.id}&subcategory=${encodeURIComponent(sub)}`}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors"
                    >
                      {sub}
                    </Link>
                  ))}
                </div>
              </div>

              <Link
                to={`/products?category=${cat.id}`}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                <span>Shop {cat.name}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
