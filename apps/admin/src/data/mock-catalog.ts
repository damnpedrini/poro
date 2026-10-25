import { ALL_PRODUCTS, BRANCHES, newId } from '@poro/core';
import type { CatalogItem, CatalogProduct, CatalogRepository } from '@poro/core';

import { persisted } from './persist';

// Catálogo central da rede + ajustes por filial (preço, estoque, disponibilidade).

type BranchOverride = { pricePerUnit?: number; active?: boolean; stock?: number | null };

type State = {
  products: CatalogProduct[];
  overrides: Record<string, Record<string, BranchOverride>>;
};

const initial = (): State => {
  const overrides: State['overrides'] = {};
  BRANCHES.forEach((branch, b) => {
    overrides[branch.id] = {};
    ALL_PRODUCTS.forEach((p, i) => {
      const ov: BranchOverride = {};
      if (b === 1 && i % 2 === 0) ov.pricePerUnit = Math.round(p.pricePerUnit * 1.08 * 10000) / 10000;
      if (b === 2 && i % 3 === 0) ov.pricePerUnit = Math.round(p.pricePerUnit * 0.95 * 10000) / 10000;
      if ((i + b) % 5 === 0) ov.stock = 4;
      else if ((i + b) % 3 === 0) ov.stock = 40;
      if ((i + b) % 11 === 0) ov.active = false;
      overrides[branch.id][p.id] = ov;
    });
  });
  return { products: ALL_PRODUCTS, overrides };
};

const store = persisted<State>('poro:admin-catalog:v2', initial);

const BRANCH_KEYS = ['pricePerUnit', 'active', 'stock'] as const;

function resolve(state: State, branchId: string, product: CatalogProduct): CatalogItem {
  const ov = state.overrides[branchId]?.[product.id] ?? {};
  return {
    ...product,
    pricePerUnit: ov.pricePerUnit ?? product.pricePerUnit,
    active: ov.active ?? true,
    stock: ov.stock === undefined ? null : ov.stock,
  };
}

export const catalogRepo: CatalogRepository = {
  async list(branchId) {
    const state = await store.get();
    return state.products.map((p) => resolve(state, branchId, p));
  },

  async create(input) {
    const state = await store.get();
    const { active, stock, ...rest } = input;
    const product: CatalogProduct = { ...rest, id: newId('prd') };
    const overrides = { ...state.overrides };
    for (const branch of BRANCHES) {
      overrides[branch.id] = { ...overrides[branch.id], [product.id]: { active, stock } };
    }
    await store.set({ products: [...state.products, product], overrides });
    return { ...product, active, stock };
  },

  async update(branchId, id, patch) {
    const state = await store.get();
    const current = state.products.find((p) => p.id === id);
    if (!current) throw new Error('Produto não encontrado');

    const centralPatch: Record<string, unknown> = {};
    const branchPatch: BranchOverride = {};
    for (const [key, value] of Object.entries(patch)) {
      if ((BRANCH_KEYS as readonly string[]).includes(key)) (branchPatch as Record<string, unknown>)[key] = value;
      else centralPatch[key] = value;
    }

    const products = state.products.map((p) => (p.id === id ? { ...p, ...centralPatch } : p));
    const overrides = {
      ...state.overrides,
      [branchId]: { ...state.overrides[branchId], [id]: { ...state.overrides[branchId]?.[id], ...branchPatch } },
    };
    const next = { products, overrides };
    await store.set(next);
    return resolve(next, branchId, products.find((p) => p.id === id)!);
  },

  async remove(id) {
    const state = await store.get();
    const overrides: State['overrides'] = {};
    for (const [branchId, map] of Object.entries(state.overrides)) {
      const { [id]: _removed, ...rest } = map;
      overrides[branchId] = rest;
    }
    await store.set({ products: state.products.filter((p) => p.id !== id), overrides });
  },
};
