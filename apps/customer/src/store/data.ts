import {
  cashbackFor,
  DEFAULT_BRANCH_ID,
  findBranch,
  newId,
  PAYMENT_LABEL,
  simulatedStatus,
  walletBalance,
  type Address,
  type AddressInput,
  type AppNotification,
  type Branch,
  type Fulfillment,
  type Order,
  type PaymentMethod,
  type SavedCard,
  type SavedList,
  type SavedListLine,
  type SubstitutionPolicy,
  type SupportTicket,
  type WalletTransaction,
} from '@poro/core';
import { useCallback, useEffect, useMemo, useRef } from 'react';

import { useAuth } from '@/store/auth';
import type { CartLine } from '@/store/cart';
import { useUserData } from '@/store/user-data';

const EMPTY_ADDRESSES: Address[] = [];
const EMPTY_CARDS: SavedCard[] = [];
const EMPTY_TX: WalletTransaction[] = [];
const EMPTY_ORDERS: Order[] = [];
const EMPTY_IDS: string[] = [];
const EMPTY_LISTS: SavedList[] = [];
const EMPTY_NOTIFS: AppNotification[] = [];
const EMPTY_TICKETS: SupportTicket[] = [];

export function useAddresses() {
  const [addresses, setAddresses, ready] = useUserData('addresses', EMPTY_ADDRESSES);

  const add = useCallback(
    (input: AddressInput) => {
      const id = newId('adr');
      setAddresses((prev) => [...prev, { ...input, id, isDefault: prev.length === 0 }]);
      return id;
    },
    [setAddresses],
  );

  const update = useCallback(
    (id: string, input: AddressInput) =>
      setAddresses((prev) => prev.map((a) => (a.id === id ? { ...a, ...input } : a))),
    [setAddresses],
  );

  const remove = useCallback(
    (id: string) =>
      setAddresses((prev) => {
        const rest = prev.filter((a) => a.id !== id);
        return rest.length && !rest.some((a) => a.isDefault) ? rest.map((a, i) => ({ ...a, isDefault: i === 0 })) : rest;
      }),
    [setAddresses],
  );

  const setDefault = useCallback(
    (id: string) => setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id }))),
    [setAddresses],
  );

  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0] ?? null;
  return { addresses, defaultAddress, ready, add, update, remove, setDefault };
}

export function useCards() {
  const [cards, setCards, ready] = useUserData('cards', EMPTY_CARDS);

  const add = useCallback(
    (card: Omit<SavedCard, 'id' | 'isDefault'>) =>
      setCards((prev) => [...prev, { ...card, id: newId('card'), isDefault: prev.length === 0 }]),
    [setCards],
  );

  const remove = useCallback(
    (id: string) =>
      setCards((prev) => {
        const rest = prev.filter((c) => c.id !== id);
        return rest.length && !rest.some((c) => c.isDefault) ? rest.map((c, i) => ({ ...c, isDefault: i === 0 })) : rest;
      }),
    [setCards],
  );

  const setDefault = useCallback(
    (id: string) => setCards((prev) => prev.map((c) => ({ ...c, isDefault: c.id === id }))),
    [setCards],
  );

  const defaultCard = cards.find((c) => c.isDefault) ?? cards[0] ?? null;
  return { cards, defaultCard, ready, add, remove, setDefault };
}

export function useWallet() {
  const [transactions, setTransactions, ready] = useUserData('wallet', EMPTY_TX);

  const addTransaction = useCallback(
    (tx: Omit<WalletTransaction, 'id' | 'createdAt'>) =>
      setTransactions((prev) => [{ ...tx, id: newId('tx'), createdAt: new Date().toISOString() }, ...prev]),
    [setTransactions],
  );

  const balance = useMemo(() => walletBalance(transactions), [transactions]);
  return { transactions, balance, ready, addTransaction };
}

export function useNotifications() {
  const [items, setItems, ready] = useUserData('notifications', EMPTY_NOTIFS);

  const push = useCallback(
    (n: Pick<AppNotification, 'title' | 'body' | 'href'>) =>
      setItems((prev) => [{ ...n, id: newId('ntf'), createdAt: new Date().toISOString(), read: false }, ...prev].slice(0, 100)),
    [setItems],
  );
  const markAllRead = useCallback(() => setItems((prev) => prev.map((n) => ({ ...n, read: true }))), [setItems]);
  const markRead = useCallback(
    (id: string) => setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n))),
    [setItems],
  );
  const clear = useCallback(() => setItems([]), [setItems]);

  const unread = items.filter((n) => !n.read).length;
  return { items, unread, ready, push, markAllRead, markRead, clear };
}

export function useOrders() {
  const [raw, setOrders, ready] = useUserData('orders', EMPTY_ORDERS);

  const orders = useMemo(() => [...raw].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [raw]);

  const add = useCallback((o: Order) => setOrders((prev) => [o, ...prev]), [setOrders]);
  const update = useCallback(
    (id: string, patch: Partial<Order>) => setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o))),
    [setOrders],
  );
  const nextNumber = useCallback(() => raw.reduce((m, o) => Math.max(m, o.number), 1000) + 1, [raw]);

  return { orders, ready, add, update, nextNumber };
}

export function useFavorites() {
  const [ids, setIds, ready] = useUserData('favorites', EMPTY_IDS);
  const toggle = useCallback(
    (id: string) => setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
    [setIds],
  );
  const isFavorite = useCallback((id: string) => ids.includes(id), [ids]);
  return { ids, ready, toggle, isFavorite };
}

export function useLists() {
  const [lists, setLists, ready] = useUserData('lists', EMPTY_LISTS);
  const save = useCallback(
    (name: string, lines: SavedListLine[]) =>
      setLists((prev) => [{ id: newId('lst'), name: name.trim(), lines, createdAt: new Date().toISOString() }, ...prev]),
    [setLists],
  );
  const remove = useCallback((id: string) => setLists((prev) => prev.filter((l) => l.id !== id)), [setLists]);
  return { lists, ready, save, remove };
}

export function useTickets() {
  const [tickets, setTickets, ready] = useUserData('tickets', EMPTY_TICKETS);
  const add = useCallback(
    (t: Omit<SupportTicket, 'id' | 'createdAt'>) =>
      setTickets((prev) => [{ ...t, id: newId('tkt'), createdAt: new Date().toISOString() }, ...prev]),
    [setTickets],
  );
  return { tickets, ready, add };
}

export function useSelectedBranch() {
  const [branchId, setBranchId] = useUserData('branch', DEFAULT_BRANCH_ID);
  return { branch: findBranch(branchId), setBranchId };
}

export type PlaceOrderInput = {
  branch: Branch;
  lines: CartLine[];
  fulfillment: Fulfillment;
  address: Address | null;
  payment: PaymentMethod;
  paymentLabel?: string;
  useCredits: boolean;
  scheduledFor: string | null;
  changeFor: number | null;
  substitution: SubstitutionPolicy;
  notes: string;
  /** Taxa já calculada para o bairro do endereço (0 na retirada). */
  deliveryFee: number;
};

export function priceOrder(subtotal: number, deliveryFee: number, balance: number, useCredits: boolean) {
  const gross = subtotal + deliveryFee;
  const creditsUsed = useCredits ? Math.min(balance, gross) : 0;
  return { creditsUsed: Math.round(creditsUsed * 100) / 100, total: Math.round((gross - creditsUsed) * 100) / 100 };
}

export function usePlaceOrder() {
  const { user } = useAuth();
  const { add, nextNumber } = useOrders();
  const { balance, addTransaction } = useWallet();
  const { push } = useNotifications();

  return useCallback(
    (input: PlaceOrderInput): Order => {
      const subtotal = input.lines.reduce((s, l) => s + l.total, 0);
      const { creditsUsed, total } = priceOrder(subtotal, input.deliveryFee, balance, input.useCredits);
      const deliveryFee = input.deliveryFee;
      const number = nextNumber();
      const order: Order = {
        id: newId('ord'),
        storeId: input.branch.id,
        storeName: input.branch.name,
        number,
        customerName: user?.name ?? '',
        customerPhone: user?.phone ?? '',
        address:
          input.fulfillment === 'retirada'
            ? `Retirada em ${input.branch.name}`
            : input.address
              ? `${input.address.street}, ${input.address.number} - ${input.address.neighborhood}, ${input.address.city}/${input.address.state}`
              : '',
        fulfillment: input.fulfillment,
        payment: input.payment,
        paymentLabel: input.paymentLabel ?? PAYMENT_LABEL[input.payment],
        items: input.lines.map((l) => ({
          productId: l.product.id,
          icon: l.product.icon,
          name: l.product.name,
          unit: l.product.unit,
          qty: l.qty,
          unitPrice: l.product.pricePerUnit,
          note: l.note || undefined,
        })),
        subtotal,
        deliveryFee,
        creditsUsed,
        total,
        substitution: input.substitution,
        scheduledFor: input.scheduledFor,
        changeFor: input.changeFor,
        notes: input.notes.trim() || undefined,
        status: 'novo',
        createdAt: new Date().toISOString(),
      };
      add(order);
      if (creditsUsed > 0) {
        addTransaction({ kind: 'uso', amount: -creditsUsed, description: `Pedido #${number}`, orderId: order.id });
      }
      push({ title: `Pedido #${number} enviado`, body: `${input.branch.name} recebeu seu pedido.`, href: `/pedido/${order.id}` });
      return order;
    },
    [user, add, nextNumber, balance, addTransaction, push],
  );
}

/** Avança os pedidos por tempo (simulação) e dispara notificação e cashback. */
export function useOrderSync() {
  const { orders, ready, update } = useOrders();
  const { addTransaction } = useWallet();
  const { push } = useNotifications();
  const ordersRef = useRef(orders);

  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);

  useEffect(() => {
    if (!ready) return;
    const tick = () => {
      const now = Date.now();
      for (const o of ordersRef.current) {
        if (o.status === 'cancelado' || o.status === 'entregue') continue;
        const next = simulatedStatus(o.createdAt, now);
        if (next === o.status) continue;
        update(o.id, { status: next });
        const pickup = o.fulfillment === 'retirada';
        const text = {
          novo: '',
          preparando: 'Seu pedido está sendo preparado.',
          saiu: pickup ? 'Seu pedido está pronto para retirada.' : 'Seu pedido saiu para entrega.',
          entregue: pickup ? 'Pedido retirado. Obrigado!' : 'Pedido entregue. Bom apetite!',
          cancelado: '',
        }[next];
        push({ title: `Pedido #${o.number}`, body: text, href: `/pedido/${o.id}` });
        if (next === 'entregue') {
          const cashback = cashbackFor(o.total);
          if (cashback > 0) {
            addTransaction({ kind: 'cashback', amount: cashback, description: `Cashback do pedido #${o.number}`, orderId: o.id });
          }
        }
      }
    };
    tick();
    const timer = setInterval(tick, 10_000);
    return () => clearInterval(timer);
  }, [ready, update, push, addTransaction]);
}
