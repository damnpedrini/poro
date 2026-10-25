import { ALL_PRODUCTS, newId } from '@poro/core';
import type { CatalogItem, CatalogRepository } from '@poro/core';

import { persisted } from './persist';

const initial = (): CatalogItem[] =>
  ALL_PRODUCTS.map((p, i) => ({ ...p, active: true, stock: i % 5 === 0 ? 4 : i % 3 === 0 ? 40 : null }));

const store = persisted<CatalogItem[]>('poro:admin-catalog:v1', initial);

export const catalogRepo: CatalogRepository = {
  async list() {
    return [...(await store.get())];
  },
  async create(input) {
    const items = await store.get();
    const item: CatalogItem = { ...input, id: newId('prd') };
    await store.set([...items, item]);
    return item;
  },
  async update(id, patch) {
    const items = await store.get();
    const current = items.find((c) => c.id === id);
    if (!current) throw new Error('Produto não encontrado');
    const updated = { ...current, ...patch };
    await store.set(items.map((c) => (c.id === id ? updated : c)));
    return updated;
  },
  async remove(id) {
    const items = await store.get();
    await store.set(items.filter((c) => c.id !== id));
  },
};
