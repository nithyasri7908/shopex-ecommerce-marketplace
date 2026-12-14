import { Product } from '../types';
import { CATALOG_PART_1 } from './catalogPart1';
import { CATALOG_PART_2 } from './catalogPart2';

export const PRODUCTS: Product[] = [...CATALOG_PART_1, ...CATALOG_PART_2];

export const FEATURED_BRANDS = Array.from(new Set(PRODUCTS.map((p) => p.brand))).sort();
