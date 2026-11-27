import { CATEGORIES, PRODUCTS, SUGGESTIONS, VARIANTS, type Category, type Mode, type Product } from './catalog';

export type ResultItem = { product: Product; qty: number };

export const MIN_PEOPLE = 1;
export const MAX_PEOPLE = 20;

/** Combina categorias; itens do mesmo grupo (ex.: cerveja) aparecem uma vez, com a maior quantidade. */
export function calculate(categories: Category[], mode: Mode, people: number): ResultItem[] {
  const merged = new Map<string, ResultItem>();

  for (const category of categories) {
    for (const product of PRODUCTS[category]) {
      const qty = qtyFor(product, people);
      const key = product.group ?? product.id;
      const existing = merged.get(key);
      if (!existing || qty > existing.qty) merged.set(key, { product: withQuality(product, mode), qty });
    }
  }
  return [...merged.values()];
}

/** Quantidade depende só do número de pessoas; a qualidade (modo) muda o produto e o preço. */
export function qtyFor(product: Product, people: number): number {
  const qty = Math.ceil(product.basePerPerson * people);
  return product.unit === 'g' ? Math.ceil(qty / 100) * 100 : qty;
}

const VARIANT_SEP = ':';

/** Produto equivalente na qualidade do modo. Variantes têm id `base:modo` para o carrinho resolvê-las via findProduct. */
export function withQuality(product: Product, mode: Mode): Product {
  if (mode === 'normal') return product;
  const variant = VARIANTS[product.id]?.[mode];
  if (!variant) return product;
  return { ...product, id: `${product.id}${VARIANT_SEP}${mode}`, name: variant.name, pricePerUnit: variant.pricePerUnit };
}

/** Produtos reais que combinam com as categorias, já com quantidade, excluindo o que já está em `current`. */
export function suggestionsFor(categories: Category[], mode: Mode, people: number, current: ResultItem[]): ResultItem[] {
  const taken = new Set(current.flatMap(({ product }) => [baseId(product.id), product.group].filter(Boolean)));
  const result: ResultItem[] = [];
  for (const id of new Set(categories.flatMap((c) => SUGGESTIONS[c]))) {
    const product = findProduct(id);
    if (!product || taken.has(product.id) || (product.group && taken.has(product.group))) continue;
    result.push({ product: withQuality(product, mode), qty: qtyFor(product, people) });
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

function baseId(id: string): string {
  return id.split(VARIANT_SEP)[0];
}

export function findProduct(id: string): Product | undefined {
  const [base, mode] = id.split(VARIANT_SEP);
  for (const list of Object.values(PRODUCTS)) {
    const found = list.find((p) => p.id === base);
    if (found) return mode ? withQuality(found, mode as Mode) : found;
  }
  return undefined;
}

/** Aceita "R$ 1.200,50", "200", "200,5". Retorna null se não houver número válido. */
export function parseBRL(input: string): number | null {
  const cleaned = input.replace(/[^0-9,]/g, '').replace(',', '.');
  const value = parseFloat(cleaned);
  return Number.isFinite(value) ? value : null;
}
