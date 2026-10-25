import { findProduct, lineTotal, stepFor, type Product, type ResultItem } from '@poro/core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const STORAGE_KEY = 'poro:cart:v2';

type CartState = { qty: Record<string, number>; notes: Record<string, string> };
const EMPTY: CartState = { qty: {}, notes: {} };

export type CartLine = { product: Product; qty: number; total: number; note: string };

type CartContextValue = {
  lines: CartLine[];
  /** Itens distintos. */
  count: number;
  total: number;
  add: (product: Product, qty: number) => void;
  addMany: (items: ResultItem[]) => void;
  replaceAll: (items: ResultItem[]) => void;
  changeQty: (productId: string, direction: 1 | -1) => void;
  setNote: (productId: string, note: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CartState>(EMPTY);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((json) => {
        if (json) setState({ ...EMPTY, ...(JSON.parse(json) as Partial<CartState>) });
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (hydrated) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, hydrated]);

  const addMany = useCallback((items: ResultItem[]) => {
    setState((prev) => {
      const qty = { ...prev.qty };
      for (const { product, qty: q } of items) qty[product.id] = (qty[product.id] ?? 0) + q;
      return { ...prev, qty };
    });
  }, []);

  const add = useCallback((product: Product, qty: number) => addMany([{ product, qty }]), [addMany]);

  const replaceAll = useCallback((items: ResultItem[]) => {
    const qty: Record<string, number> = {};
    for (const { product, qty: q } of items) qty[product.id] = q;
    setState({ qty, notes: {} });
  }, []);

  const changeQty = useCallback((productId: string, direction: 1 | -1) => {
    setState((prev) => {
      const product = findProduct(productId);
      if (!product || prev.qty[productId] === undefined) return prev;
      const next = prev.qty[productId] + direction * stepFor(product);
      const qty = { ...prev.qty };
      const notes = { ...prev.notes };
      if (next <= 0) {
        delete qty[productId];
        delete notes[productId];
      } else {
        qty[productId] = next;
      }
      return { qty, notes };
    });
  }, []);

  const setNote = useCallback((productId: string, note: string) => {
    setState((prev) => {
      const notes = { ...prev.notes };
      if (note.trim()) notes[productId] = note;
      else delete notes[productId];
      return { ...prev, notes };
    });
  }, []);

  const clear = useCallback(() => setState(EMPTY), []);

  const value = useMemo<CartContextValue>(() => {
    const lines: CartLine[] = [];
    for (const [id, qty] of Object.entries(state.qty)) {
      const product = findProduct(id);
      if (product) lines.push({ product, qty, total: lineTotal(product, qty), note: state.notes[id] ?? '' });
    }
    return {
      lines,
      count: lines.length,
      total: lines.reduce((sum, l) => sum + l.total, 0),
      add,
      addMany,
      replaceAll,
      changeQty,
      setNote,
      clear,
    };
  }, [state, add, addMany, replaceAll, changeQty, setNote, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart deve ser usado dentro de <CartProvider>');
  return ctx;
}
