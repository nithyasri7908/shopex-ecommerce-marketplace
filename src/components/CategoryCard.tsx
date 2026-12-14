import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Category } from '../types';
import { ProductImage } from './ProductImage';

interface CategoryCardProps {
  category: Category;
  productCount?: number;
}

export function CategoryCard({ category, productCount }: CategoryCardProps) {
  return (
    <Link
      to={`/products?category=${category.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <ProductImage
          src={category.image}
          alt={category.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
              {category.name}
            </h3>
            <ArrowUpRight
              className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600 shrink-0"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 line-clamp-2">
            {category.description}
          </p>
        </div>
        <p className="mt-4 text-xs font-medium text-slate-500 tabular-nums">
          {productCount !== undefined ? `${productCount} products available` : category.featuredLabel}
        </p>
      </div>
    </Link>
  );
}
