import type { Category, Product } from './catalog';

export type OrderStatus = 'novo' | 'preparando' | 'saiu' | 'entregue' | 'cancelado';
export type PaymentMethod = 'pix' | 'cartao' | 'dinheiro';
export type Fulfillment = 'entrega' | 'retirada';
export type SubstitutionPolicy = 'substituir' | 'remover' | 'ligar';

export type OrderItem = {
  productId: string;
  icon: string;
  name: string;
  unit: Product['unit'];
  qty: number;
  unitPrice: number;
  note?: string;
};

export type OrderRating = { stars: number; comment: string; createdAt: string };

export type Order = {
  id: string;
  storeId: string;
  storeName?: string;
  number: number;
  customerName: string;
  customerPhone: string;
  address: string;
  fulfillment: Fulfillment;
  payment: PaymentMethod;
  /** Descrição curta do meio de pagamento (ex.: "Visa final 4242"). */
  paymentLabel?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  /** Créditos da carteira aplicados (valor positivo). */
  creditsUsed: number;
  total: number;
  substitution: SubstitutionPolicy;
  scheduledFor?: string | null;
  changeFor?: number | null;
  notes?: string;
  status: OrderStatus;
  cancelReason?: string;
  rating?: OrderRating;
  createdAt: string; // ISO 8601
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  novo: 'Novo',
  preparando: 'Preparando',
  saiu: 'Saiu para entrega',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
};

export const SUBSTITUTION_LABEL: Record<SubstitutionPolicy, string> = {
  substituir: 'Substituir por similar',
  remover: 'Remover o item',
  ligar: 'Me ligar para combinar',
};

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  pix: 'PIX',
  cartao: 'Cartão',
  dinheiro: 'Dinheiro',
};

export const CANCEL_REASONS = [
  'Item indisponível',
  'Endereço fora da área de entrega',
  'Loja fechando',
  'Pedido duplicado',
  'Solicitado pelo cliente',
] as const;

export const statusLabel = (o: Pick<Order, 'status' | 'fulfillment'>) =>
  o.status === 'saiu' && o.fulfillment === 'retirada' ? 'Pronto para retirada' : STATUS_LABEL[o.status];

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  novo: 'preparando',
  preparando: 'saiu',
  saiu: 'entregue',
};

export function nextStatus(status: OrderStatus): OrderStatus | null {
  return NEXT_STATUS[status] ?? null;
}

/** O cliente só cancela enquanto a loja ainda não começou a preparar. */
export const customerCanCancel = (status: OrderStatus) => status === 'novo';

export const isActiveOrder = (status: OrderStatus) => status !== 'entregue' && status !== 'cancelado';

/** Status simulado por tempo decorrido, usado enquanto cliente e admin não compartilham um banco. */
export function simulatedStatus(createdAtIso: string, now = Date.now()): OrderStatus {
  const min = (now - new Date(createdAtIso).getTime()) / 60_000;
  if (min < 1) return 'novo';
  if (min < 3) return 'preparando';
  if (min < 6) return 'saiu';
  return 'entregue';
}

export type CatalogItem = Product & {
  category: Category;
  active: boolean;
  /** null = estoque não controlado. */
  stock: number | null;
};

export type Unsubscribe = () => void;

/** Contrato de dados do admin: a implementação mock será trocada pela do Supabase. */
export interface OrdersRepository {
  /** Sem branchId, retorna os pedidos de toda a rede. */
  list(branchId?: string): Promise<Order[]>;
  get(id: string): Promise<Order | null>;
  updateStatus(id: string, status: OrderStatus, cancelReason?: string): Promise<Order>;
  subscribe(onChange: () => void): Unsubscribe;
}

/** Catálogo central da rede com preço, estoque e disponibilidade por filial. */
export interface CatalogRepository {
  list(branchId: string): Promise<CatalogItem[]>;
  /** Cria na rede inteira; preço, estoque e disponibilidade valem para todas as filiais. */
  create(input: Omit<CatalogItem, 'id'>): Promise<CatalogItem>;
  /** Campos da rede (nome, categoria...) mudam em todas as filiais; preço, estoque e disponibilidade só na filial. */
  update(branchId: string, id: string, patch: Partial<Omit<CatalogItem, 'id'>>): Promise<CatalogItem>;
  remove(id: string): Promise<void>;
}
