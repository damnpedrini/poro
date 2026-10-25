import type { Order, PaymentMethod } from '@poro/core';

export type Period = 'hoje' | '7d' | '30d';

export const PERIOD_LABEL: Record<Period, string> = { hoje: 'Hoje', '7d': '7 dias', '30d': '30 dias' };

export function periodStart(period: Period, now = new Date()): Date {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (period === '7d') start.setDate(start.getDate() - 6);
  if (period === '30d') start.setDate(start.getDate() - 29);
  return start;
}

export type TopProduct = { name: string; icon: string; qtyOrders: number; revenue: number };
export type DayTotal = { label: string; total: number };

export type Stats = {
  revenue: number;
  count: number;
  canceled: number;
  ticket: number;
  byPayment: Record<PaymentMethod, { count: number; total: number }>;
  top: TopProduct[];
  days: DayTotal[];
};

export function computeStats(orders: Order[], period: Period, now = new Date()): Stats {
  const start = periodStart(period, now);
  const inRange = orders.filter((o) => new Date(o.createdAt) >= start);
  const valid = inRange.filter((o) => o.status !== 'cancelado');
  const revenue = valid.reduce((s, o) => s + o.total, 0);

  const byPayment: Stats['byPayment'] = { pix: { count: 0, total: 0 }, cartao: { count: 0, total: 0 }, dinheiro: { count: 0, total: 0 } };
  const products = new Map<string, TopProduct>();
  for (const o of valid) {
    byPayment[o.payment].count += 1;
    byPayment[o.payment].total += o.total;
    for (const i of o.items) {
      const cur = products.get(i.productId) ?? { name: i.name, icon: i.icon, qtyOrders: 0, revenue: 0 };
      cur.qtyOrders += 1;
      cur.revenue += i.qty * i.unitPrice;
      products.set(i.productId, cur);
    }
  }

  const dayCount = period === 'hoje' ? 0 : period === '7d' ? 7 : 30;
  const days: DayTotal[] = [];
  for (let d = dayCount - 1; d >= 0; d--) {
    const day = new Date(now);
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - d);
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    const total = valid.filter((o) => new Date(o.createdAt) >= day && new Date(o.createdAt) < next).reduce((s, o) => s + o.total, 0);
    days.push({ label: `${String(day.getDate()).padStart(2, '0')}/${String(day.getMonth() + 1).padStart(2, '0')}`, total });
  }

  return {
    revenue,
    count: valid.length,
    canceled: inRange.length - valid.length,
    ticket: valid.length ? revenue / valid.length : 0,
    byPayment,
    top: [...products.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
    days,
  };
}
