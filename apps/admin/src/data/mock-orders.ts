import { ALL_PRODUCTS, BRANCHES, nextStatus } from '@poro/core';
import type { Order, OrderItem, OrdersRepository, OrderStatus, PaymentMethod } from '@poro/core';

// Pedidos em memória (regenerados a cada abertura); serão substituídos pelo banco.

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CUSTOMERS = [
  { name: 'Marina Souza', phone: '(41) 99876-5432', address: 'Rua das Flores, 120 - Batel, Curitiba/PR' },
  { name: 'Carlos Pereira', phone: '(41) 98811-2200', address: 'Av. Sete de Setembro, 800 - Centro, Curitiba/PR' },
  { name: 'Ana Lima', phone: '(41) 99123-4567', address: 'Rua XV de Novembro, 45 - Centro, Curitiba/PR' },
  { name: 'João Mendes', phone: '(41) 99700-1010', address: 'Rua Padre Anchieta, 300 - Bigorrilho, Curitiba/PR' },
  { name: 'Fernanda Rocha', phone: '(41) 99555-8899', address: 'Rua Brasílio Itiberê, 77 - Água Verde, Curitiba/PR' },
  { name: 'Ricardo Alves', phone: '(41) 99222-3344', address: 'Rua Mateus Leme, 1500 - São Francisco, Curitiba/PR' },
  { name: 'Patrícia Gomes', phone: '(41) 99333-4455', address: 'Av. Batel, 1230 - Batel, Curitiba/PR' },
  { name: 'Eduardo Xavier', phone: '(41) 99444-5566', address: 'Rua Comendador Araújo, 600 - Centro, Curitiba/PR' },
];

const PAYMENTS: PaymentMethod[] = ['pix', 'cartao', 'dinheiro'];

function buildItems(rnd: () => number): OrderItem[] {
  const count = 2 + Math.floor(rnd() * 4);
  const picked = new Map<string, OrderItem>();
  while (picked.size < count) {
    const p = ALL_PRODUCTS[Math.floor(rnd() * ALL_PRODUCTS.length)];
    const qty = p.unit === 'g' ? 500 + Math.floor(rnd() * 3) * 500 : 1 + Math.floor(rnd() * 4);
    picked.set(p.id, { productId: p.id, icon: p.icon, name: p.name, unit: p.unit, qty, unitPrice: p.pricePerUnit });
  }
  return [...picked.values()];
}

function makeOrder(number: number, ageMin: number, status: OrderStatus, rnd: () => number, branchIndex?: number): Order {
  const branch = BRANCHES[branchIndex ?? Math.floor(rnd() * BRANCHES.length)];
  const customer = CUSTOMERS[Math.floor(rnd() * CUSTOMERS.length)];
  const items = buildItems(rnd);
  const subtotal = Math.round(items.reduce((s, i) => s + i.qty * i.unitPrice, 0) * 100) / 100;
  const pickup = rnd() < 0.15;
  const deliveryFee = pickup ? 0 : 6.9;
  const payment = PAYMENTS[Math.floor(rnd() * PAYMENTS.length)];
  return {
    id: `ord-${number}`,
    storeId: branch.id,
    storeName: branch.name,
    number,
    customerName: customer.name,
    customerPhone: customer.phone,
    address: pickup ? `Retirada em ${branch.name}` : customer.address,
    fulfillment: pickup ? 'retirada' : 'entrega',
    payment,
    paymentLabel: payment === 'pix' ? 'PIX' : payment === 'cartao' ? 'Cartão' : 'Dinheiro',
    items,
    subtotal,
    deliveryFee,
    creditsUsed: 0,
    total: Math.round((subtotal + deliveryFee) * 100) / 100,
    substitution: 'substituir',
    status,
    cancelReason: status === 'cancelado' ? 'Item indisponível' : undefined,
    createdAt: minutesAgo(ageMin),
  };
}

function seed(): Order[] {
  const rnd = mulberry32(20261024);
  // Pedidos recentes espalhados entre as filiais (índice da filial fixo para a demo).
  const recent: [number, OrderStatus, number][] = [
    [3, 'novo', 1],
    [11, 'novo', 0],
    [24, 'preparando', 1],
    [41, 'saiu', 2],
    [95, 'entregue', 0],
    [130, 'novo', 2],
  ];
  const orders = recent.map(([age, status, branch], i) => makeOrder(1042 - i, age, status, rnd, branch));
  for (let i = 0; i < 60; i++) {
    const age = 180 + Math.floor(rnd() * 30 * 24 * 60 - 180); // até 30 dias atrás
    const status: OrderStatus = rnd() < 0.08 ? 'cancelado' : 'entregue';
    orders.push(makeOrder(1036 - i, age, status, rnd));
  }
  return orders;
}

let orders: Order[] = seed();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

export const ordersRepo: OrdersRepository = {
  async list(branchId) {
    const scoped = branchId ? orders.filter((o) => o.storeId === branchId) : orders;
    return [...scoped].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async get(id) {
    return orders.find((o) => o.id === id) ?? null;
  },
  async updateStatus(id, status, cancelReason) {
    const current = orders.find((o) => o.id === id);
    if (!current) throw new Error('Pedido não encontrado');
    const allowed = status === 'cancelado' ? current.status === 'novo' || current.status === 'preparando' : nextStatus(current.status) === status;
    if (!allowed) throw new Error('Transição de status inválida');
    const updated: Order = { ...current, status, cancelReason: status === 'cancelado' ? cancelReason : current.cancelReason };
    orders = orders.map((o) => (o.id === id ? updated : o));
    notify();
    return updated;
  },
  subscribe(onChange) {
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  },
};

/** Demo: cria um pedido novo na filial indicada, como se viesse do app do cliente. */
export function simulateNewOrder(branchId?: string): Order {
  const number = orders.reduce((m, o) => Math.max(m, o.number), 1000) + 1;
  const index = Math.max(0, BRANCHES.findIndex((b) => b.id === branchId));
  const order = makeOrder(number, 0, 'novo', mulberry32(number * 7919), branchId ? index : undefined);
  orders = [order, ...orders];
  notify();
  return order;
}
