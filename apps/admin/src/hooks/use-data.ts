import type { CatalogItem, Order, Review, StaffMember, StoreSettings } from '@poro/core';
import { useCallback, useEffect, useState } from 'react';

import { catalogRepo, ordersRepo, reviewsRepo, storeRepo, teamRepo } from '@/data';

type Subscribe = (onChange: () => void) => () => void;

function useLoad<T>(load: () => Promise<T>, subscribe?: Subscribe) {
  const [data, setData] = useState<T | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    const run = () =>
      load().then((value) => {
        if (alive) setData(value);
      });
    run();
    const unsubscribe = subscribe?.(run);
    return () => {
      alive = false;
      unsubscribe?.();
    };
  }, [load, subscribe, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, loading: data === null, reload };
}

const subscribeOrders: Subscribe = (cb) => ordersRepo.subscribe(cb);
const subscribeStore: Subscribe = (cb) => storeRepo.subscribe(cb);
const loadOrders = () => ordersRepo.list();
const loadStore = () => storeRepo.get();
const loadCatalog = () => catalogRepo.list();
const loadTeam = () => teamRepo.list();
const loadReviews = () => reviewsRepo.list();

export function useOrders() {
  const { data, loading } = useLoad<Order[]>(loadOrders, subscribeOrders);
  return { orders: data ?? EMPTY_ORDERS, loading };
}

const EMPTY_ORDERS: Order[] = [];

export function useOrder(id: string | undefined) {
  const load = useCallback(() => (id ? ordersRepo.get(id) : Promise.resolve(null)), [id]);
  const { data, loading } = useLoad<Order | null>(load, subscribeOrders);
  return { order: data, loading };
}

export function useStoreSettings() {
  const { data, loading } = useLoad<StoreSettings>(loadStore, subscribeStore);
  const update = useCallback((patch: Partial<StoreSettings>) => storeRepo.update(patch), []);
  return { settings: data, loading, update };
}

export function useCatalog() {
  const { data, loading, reload } = useLoad<CatalogItem[]>(loadCatalog);
  return { items: data ?? EMPTY_CATALOG, loading, reload };
}

const EMPTY_CATALOG: CatalogItem[] = [];

export function useTeam() {
  const { data, loading, reload } = useLoad<StaffMember[]>(loadTeam);
  return { members: data ?? EMPTY_MEMBERS, loading, reload };
}

const EMPTY_MEMBERS: StaffMember[] = [];

export function useReviews() {
  const { data, loading, reload } = useLoad<Review[]>(loadReviews);
  return { reviews: data ?? EMPTY_REVIEWS, loading, reload };
}

const EMPTY_REVIEWS: Review[] = [];
