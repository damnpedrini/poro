import { PRODUCTS, nextStatus } from '@poro/core';
import type {
  AuthRepository,
  CatalogItem,
  CatalogRepository,
  Order,
  OrderItem,
  OrdersRepository,
  PaymentMethod,
} from '@poro/core';

// Implementações em memória; serão substituídas pelas do Supabase mantendo os mesmos contratos.

const STORE_ID = 'store-demo';
const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

function buildItems(picks: [productId: string, qty: number][]): OrderItem[] {
  const all = Object.values(PRODUCTS).flat();
  return picks.map(([id, qty]) => {
    const p = all.find((x) => x.id === id)!;
    return { productId: p.id, icon: p.icon, name: p.name, unit: p.unit, qty, unitPrice: p.pricePerUnit };
  });
}

function order(
  number: number,
  customerName: string,
  customerPhone: string,
  address: string,
  payment: PaymentMethod,
  status: Order['status'],
  ageMin: number,
  picks: [string, number][],
): Order {
  const items = buildItems(picks);
  return {
    id: `ord-${number}`,
    storeId: STORE_ID,
    number,
    customerName,
    customerPhone,
    address,
    payment,
    items,
    total: items.reduce((s, i) => s + i.qty * i.unitPrice, 0),
    status,
    createdAt: minutesAgo(ageMin),
  };
}

let orders: Order[] = [
  order(1042, 'Marina Souza', '(41) 99876-5432', 'Rua das Flores, 120, Batel', 'pix', 'novo', 3, [
    ['carne-bovina', 3],
    ['cerveja-lata', 18],
    ['pao-de-alho', 6],
  ]),
  order(1041, 'Carlos Pereira', '(41) 98811-2200', 'Av. Sete de Setembro, 800, Centro', 'cartao', 'novo', 11, [
    ['arroz-5kg', 2],
    ['feijao-1kg', 2],
    ['leite-integral', 6],
  ]),
  order(1040, 'Ana Lima', '(41) 99123-4567', 'Rua XV de Novembro, 45, Centro', 'pix', 'preparando', 24, [
    ['pao-frances', 1],
    ['cafe-moido-500g', 1],
    ['ovos-duzia', 1],
  ]),
  order(1039, 'João Mendes', '(41) 99700-1010', 'Rua Padre Anchieta, 300, Bigorrilho', 'cartao', 'saiu', 41, [
    ['vinho-tinto-750', 2],
    ['agua-mineral', 6],
  ]),
  order(1038, 'Fernanda Rocha', '(41) 99555-8899', 'Rua Brasílio Itiberê, 77, Água Verde', 'pix', 'entregue', 95, [
    ['costelinha-suina', 2],
    ['refrigerante-2l', 3],
  ]),
];

const orderListeners = new Set<() => void>();
const notifyOrders = () => orderListeners.forEach((l) => l());

export const ordersRepo: OrdersRepository = {
  async list() {
    return [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async get(id) {
    return orders.find((o) => o.id === id) ?? null;
  },
  async updateStatus(id, status) {
    const current = orders.find((o) => o.id === id);
    if (!current) throw new Error('Pedido não encontrado');
    const allowed = status === 'cancelado' || nextStatus(current.status) === status;
    if (!allowed) throw new Error('Transição de status inválida');
    const updated = { ...current, status };
    orders = orders.map((o) => (o.id === id ? updated : o));
    notifyOrders();
    return updated;
  },
  subscribe(onChange) {
    orderListeners.add(onChange);
    return () => {
      orderListeners.delete(onChange);
    };
  },
};

let catalog: CatalogItem[] = Object.values(PRODUCTS)
  .flat()
  .map((p) => ({ ...p, active: true }));

export const catalogRepo: CatalogRepository = {
  async list() {
    return [...catalog];
  },
  async update(id, patch) {
    const current = catalog.find((c) => c.id === id);
    if (!current) throw new Error('Produto não encontrado');
    const updated = { ...current, ...patch };
    catalog = catalog.map((c) => (c.id === id ? updated : c));
    return updated;
  },
};

export const authRepo: AuthRepository = {
  async signIn(email, password) {
    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 6) throw new Error('E-mail ou senha inválidos');
    return { email, storeName: 'Mercado Demo' };
  },
  async signOut() {},
};
