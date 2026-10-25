import { CATEGORIES, PRODUCTS, type Category, type Product, type Unit } from './catalog';

export type CatalogProduct = Product & { category: Category };

export const ALL_PRODUCTS: CatalogProduct[] = CATEGORIES.flatMap((c) =>
  PRODUCTS[c.id].map((p) => ({ ...p, category: c.id })),
);

export const UNITS: { id: Unit; label: string }[] = [
  { id: 'un', label: 'Unidade' },
  { id: 'kg', label: 'Quilo' },
  { id: 'g', label: 'Grama' },
  { id: 'pct', label: 'Pacote' },
  { id: 'L', label: 'Litro' },
  { id: 'dz', label: 'Dúzia' },
];

/** Ícones Ionicons oferecidos ao cadastrar produtos. */
export const PRODUCT_ICONS = [
  'flame-outline',
  'restaurant-outline',
  'beer-outline',
  'wine-outline',
  'beaker-outline',
  'water-outline',
  'basket-outline',
  'nutrition-outline',
  'egg-outline',
  'cafe-outline',
  'pizza-outline',
  'ice-cream-outline',
  'cube-outline',
  'flask-outline',
  'flash-outline',
] as const;

export const categoryLabel = (id: Category) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

export const LOW_STOCK_LIMIT = 5;

export const catalogItemLow = (item: { stock: number | null }) => item.stock !== null && item.stock <= LOW_STOCK_LIMIT;

/** Quantidade inicial ao adicionar um produto avulso. */
export const defaultQty = (p: Pick<Product, 'unit'>) => (p.unit === 'g' ? 500 : 1);

/** Preço exibido ao usuário: produtos em gramas aparecem por kg. */
export function priceFactor(p: Pick<Product, 'unit'>): number {
  return p.unit === 'g' ? 1000 : 1;
}

export const priceUnitLabel = (p: Pick<Product, 'unit'>) => (p.unit === 'g' ? 'kg' : p.unit);
