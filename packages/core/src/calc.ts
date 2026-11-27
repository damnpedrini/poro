import { CATEGORIES, PRODUCTS, SUGGESTIONS, VARIANTS, type Category, type Mode, type Product } from './catalog';

export type ResultItem = { product: Product; qty: number };

export const MIN_PEOPLE = 1;
export const MAX_PEOPLE = 20;

const LOWER_TIER: Record<Mode, Mode | null> = { premium: 'normal', normal: 'economico', economico: null };

/**
 * Combina categorias; itens do mesmo grupo (ex.: cerveja) aparecem uma vez, com a maior quantidade.
 * Com `budget`, rebaixa a qualidade dos itens (maior economia primeiro) até o total caber; a quantidade nunca muda.
 */
export function calculate(categories: Category[], mode: Mode, people: number, budget?: number | null): ResultItem[] {
  const merged = new Map<string, { base: Product; qty: number; tier: Mode }>();

  for (const category of categories) {
    for (const product of PRODUCTS[category]) {
      const qty = qtyFor(product, people);
      const key = product.group ?? product.id;
      const existing = merged.get(key);
      if (!existing || qty > existing.qty) merged.set(key, { base: product, qty, tier: mode });
    }
  }

  const entries = [...merged.values()];
  const cost = (e: { base: Product; qty: number; tier: Mode }, tier: Mode) => lineTotal(withQuality(e.base, tier), e.qty);

  if (budget != null && budget > 0) {
    let total = entries.reduce((sum, e) => sum + cost(e, e.tier), 0);
    while (total > budget) {
      let best: { entry: (typeof entries)[number]; lower: Mode; saving: number } | null = null;
      for (const entry of entries) {
        const lower = LOWER_TIER[entry.tier];
        if (!lower) continue;
        const saving = cost(entry, entry.tier) - cost(entry, lower);
        if (saving > 0 && (!best || saving > best.saving)) best = { entry, lower, saving };
        // sem variante nesse nível (ex.: água): tenta o próximo nível abaixo
        else if (saving <= 0 && LOWER_TIER[lower]) {
          const lowest = LOWER_TIER[lower]!;
          const deeper = cost(entry, entry.tier) - cost(entry, lowest);
          if (deeper > 0 && (!best || deeper > best.saving)) best = { entry, lower: lowest, saving: deeper };
        }
      }
      if (!best) break;
      best.entry.tier = best.lower;
      total -= best.saving;
    }
  }

  return entries.map((e) => ({ product: withQuality(e.base, e.tier), qty: e.qty }));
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
