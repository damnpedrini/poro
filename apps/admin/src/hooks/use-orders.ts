import type { Order } from '@poro/core';
import { useEffect, useState } from 'react';

import { ordersRepo } from '@/data';

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const load = () =>
      ordersRepo.list().then((list) => {
        if (!alive) return;
        setOrders(list);
        setLoading(false);
      });
    load();
    const unsubscribe = ordersRepo.subscribe(load);
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  return { orders, loading };
}

export function useOrder(id: string | undefined) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let alive = true;
    const load = () =>
      ordersRepo.get(id).then((found) => {
        if (!alive) return;
        setOrder(found);
        setLoading(false);
      });
    load();
    const unsubscribe = ordersRepo.subscribe(load);
    return () => {
      alive = false;
      unsubscribe();
    };
  }, [id]);

  return { order, loading };
}
