import { MODES, PRODUCTS, type Category, type Mode, type Product } from './catalog';

export type ResultItem = { product: Product; qty: number };

export const MIN_PEOPLE = 1;
export const MAX_PEOPLE = 20;

export function calculate(category: Category, mode: Mode, people: number): ResultItem[] {
  const multiplier = MODES.find((m) => m.id === mode)?.multiplier ?? 1;
  return PRODUCTS[category].map((product) => {
    let qty = Math.ceil(product.basePerPerson * people * multiplier);
    if (product.unit === 'g') qty = Math.ceil(qty / 100) * 100;
    return { product, qty };
  });
}

export function stepFor(product: Product): number {
  return product.unit === 'g' ? 100 : 1;
}

export function lineTotal(product: Product, qty: number): number {
  return product.pricePerUnit * qty;
}

export function findProduct(id: string): Product | undefined {
  for (const list of Object.values(PRODUCTS)) {
    const found = list.find((p) => p.id === id);
    if (found) return found;
  }
  return undefined;
}

/** Aceita "R$ 1.200,50", "200", "200,5". Retorna null se não houver número válido. */
export function parseBRL(input: string): number | null {
  const cleaned = input.replace(/[^0-9,]/g, '').replace(',', '.');
  const value = parseFloat(cleaned);
  return Number.isFinite(value) ? value : null;
}
