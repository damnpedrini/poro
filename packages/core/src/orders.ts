import type { Product } from './catalog';

export type OrderStatus = 'novo' | 'preparando' | 'saiu' | 'entregue' | 'cancelado';
export type PaymentMethod = 'pix' | 'cartao';

export type OrderItem = {
  productId: string;
  icon: string;
  name: string;
  unit: Product['unit'];
  qty: number;
  unitPrice: number;
};

export type Order = {
  id: string;
  storeId: string;
  number: number;
  customerName: string;
  customerPhone: string;
  address: string;
  payment: PaymentMethod;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string; // ISO 8601
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  novo: 'Novo',
  preparando: 'Preparando',
  saiu: 'Saiu para entrega',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
};

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  novo: 'preparando',
  preparando: 'saiu',
  saiu: 'entregue',
};

export function nextStatus(status: OrderStatus): OrderStatus | null {
  return NEXT_STATUS[status] ?? null;
}

export type CatalogItem = Product & { active: boolean };

export type Unsubscribe = () => void;

/** Contrato de dados do admin: a implementação mock será trocada pela do Supabase. */
export interface OrdersRepository {
  list(): Promise<Order[]>;
  get(id: string): Promise<Order | null>;
  updateStatus(id: string, status: OrderStatus): Promise<Order>;
  subscribe(onChange: () => void): Unsubscribe;
}

export interface CatalogRepository {
  list(): Promise<CatalogItem[]>;
  update(id: string, patch: Partial<Pick<CatalogItem, 'pricePerUnit' | 'active'>>): Promise<CatalogItem>;
}

export interface AuthRepository {
  signIn(email: string, password: string): Promise<{ email: string; storeName: string }>;
  signOut(): Promise<void>;
}
