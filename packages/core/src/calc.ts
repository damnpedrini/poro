import { CATEGORIES, MODES, PRODUCTS, SUGGESTIONS, type Category, type Mode, type Product } from './catalog';

export type ResultItem = { product: Product; qty: number };

export const MIN_PEOPLE = 1;
export const MAX_PEOPLE = 20;

/** Combina categorias; itens do mesmo grupo (ex.: cerveja) aparecem uma vez, com a maior quantidade. */
export function calculate(categories: Category[], mode: Mode, people: number): ResultItem[] {
  const merged = new Map<string, ResultItem>();

  for (const category of categories) {
    for (const product of PRODUCTS[category]) {
      const qty = qtyFor(product, mode, people);
      const key = product.group ?? product.id;
      const existing = merged.get(key);
      if (!existing || qty > existing.qty) merged.set(key, { product, qty });
    }
  }
  return [...merged.values()];
}

export function qtyFor(product: Product, mode: Mode, people: number): number {
  const multiplier = MODES.find((m) => m.id === mode)?.multiplier ?? 1;
  const qty = Math.ceil(product.basePerPerson * people * multiplier);
  return product.unit === 'g' ? Math.ceil(qty / 100) * 100 : qty;
}

/** Produtos reais que combinam com as categorias, já com quantidade, excluindo o que já está em `current`. */
export function suggestionsFor(categories: Category[], mode: Mode, people: number, current: ResultItem[]): ResultItem[] {
  const taken = new Set(current.flatMap(({ product }) => [product.id, product.group].filter(Boolean)));
  const result: ResultItem[] = [];
  for (const id of new Set(categories.flatMap((c) => SUGGESTIONS[c]))) {
    const product = findProduct(id);
    if (!product || taken.has(product.id) || (product.group && taken.has(product.group))) continue;
    result.push({ product, qty: qtyFor(product, mode, people) });
  }
  return result;
}

/** Lê "churrasco,bebidas" (parâmetro de rota); inválido ou vazio vira ["churrasco"]. */
export function parseCategories(raw: string | undefined): Category[] {
  const wanted = new Set((raw ?? '').split(','));
  const valid = CATEGORIES.filter((c) => wanted.has(c.id)).map((c) => c.id);
  return valid.length ? valid : ['churrasco'];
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
