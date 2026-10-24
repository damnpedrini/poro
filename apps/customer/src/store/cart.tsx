import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { findProduct, lineTotal, stepFor, type Product, type ResultItem } from '@poro/core';

const STORAGE_KEY = 'poro:cart:v1';

type Lines = Record<string, number>; // productId -> qty

export type CartLine = { product: Product; qty: number; total: number };

type CartContextValue = {
  lines: CartLine[];
  count: number;
  total: number;
  addMany: (items: ResultItem[]) => void;
  changeQty: (productId: string, direction: 1 | -1) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<Lines>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((json) => {
        if (json) setRaw(JSON.parse(json) as Lines);
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (hydrated) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(raw)).catch(() => {});
  }, [raw, hydrated]);

  const addMany = useCallback((items: ResultItem[]) => {
    setRaw((prev) => {
      const next = { ...prev };
      for (const { product, qty } of items) next[product.id] = (next[product.id] ?? 0) + qty;
      return next;
    });
  }, []);

  const changeQty = useCallback((productId: string, direction: 1 | -1) => {
    setRaw((prev) => {
      const product = findProduct(productId);
      if (!product || prev[productId] === undefined) return prev;
      const qty = prev[productId] + direction * stepFor(product);
      const next = { ...prev };
      if (qty <= 0) delete next[productId];
      else next[productId] = qty;
      return next;
    });
  }, []);

  const clear = useCallback(() => setRaw({}), []);

  const value = useMemo<CartContextValue>(() => {
    const lines: CartLine[] = [];
    for (const [id, qty] of Object.entries(raw)) {
      const product = findProduct(id);
      if (product) lines.push({ product, qty, total: lineTotal(product, qty) });
    }
    return {
      lines,
      count: lines.length,
      total: lines.reduce((sum, l) => sum + l.total, 0),
      addMany,
      changeQty,
      clear,
    };
  }, [raw, addMany, changeQty, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart deve ser usado dentro de <CartProvider>');
  return ctx;
}
