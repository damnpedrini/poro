import type { CatalogItem, Order, Review, StaffMember, StoreSettings } from '@poro/core';
import { useCallback, useEffect, useState } from 'react';

import { catalogRepo, ordersRepo, reviewsRepo, storeRepo, teamRepo } from '@/data';
import { useBranch } from '@/store/branch';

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
const loadTeam = () => teamRepo.list();

const EMPTY_ORDERS: Order[] = [];
const EMPTY_CATALOG: CatalogItem[] = [];
const EMPTY_MEMBERS: StaffMember[] = [];
const EMPTY_REVIEWS: Review[] = [];

/** Pedidos do escopo atual: a filial ativa ou a rede toda. */
export function useOrders() {
  const { scope } = useBranch();
  const load = useCallback(() => ordersRepo.list(scope === 'todas' ? undefined : scope), [scope]);
  const { data, loading } = useLoad<Order[]>(load, subscribeOrders);
  return { orders: data ?? EMPTY_ORDERS, loading };
}

export function useOrder(id: string | undefined) {
  const load = useCallback(() => (id ? ordersRepo.get(id) : Promise.resolve(null)), [id]);
  const { data, loading } = useLoad<Order | null>(load, subscribeOrders);
  return { order: data, loading };
}

/** Configuração da filial ativa; settings é null quando o escopo é a rede toda. */
export function useStoreSettings() {
  const { branch } = useBranch();
  const update = useCallback(
    (patch: Partial<Omit<StoreSettings, 'id'>>) => {
      if (!branch) return Promise.reject(new Error('Selecione uma filial'));
      return storeRepo.update(branch.id, patch);
    },
    [branch],
  );
  return { settings: branch, update };
}

/** Catálogo com preço, estoque e disponibilidade da filial ativa. */
export function useCatalog() {
  const { branch } = useBranch();
  const branchId = branch?.id;
  const load = useCallback(() => (branchId ? catalogRepo.list(branchId) : Promise.resolve(EMPTY_CATALOG)), [branchId]);
  const { data, loading, reload } = useLoad<CatalogItem[]>(load);
  return { items: data ?? EMPTY_CATALOG, loading, reload, branchId };
}

export function useTeam() {
  const { data, loading, reload } = useLoad<StaffMember[]>(loadTeam);
  return { members: data ?? EMPTY_MEMBERS, loading, reload };
}

export function useReviews() {
  const { scope } = useBranch();
  const load = useCallback(() => reviewsRepo.list(scope === 'todas' ? undefined : scope), [scope]);
  const { data, loading, reload } = useLoad<Review[]>(load);
  return { reviews: data ?? EMPTY_REVIEWS, loading, reload };
}
