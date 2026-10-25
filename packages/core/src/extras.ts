export type AppNotification = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  /** Rota do app para abrir ao tocar. */
  href?: string;
};

export type SavedListLine = { productId: string; qty: number };

export type SavedList = {
  id: string;
  name: string;
  lines: SavedListLine[];
  createdAt: string;
};

export type SupportTicket = {
  id: string;
  orderId?: string;
  topic: string;
  message: string;
  createdAt: string;
};

export type Review = {
  id: string;
  orderNumber: number;
  customerName: string;
  stars: number;
  comment: string;
  createdAt: string;
  reply?: string;
};

export type StaffRole = 'dono' | 'funcionario';

export type StaffMember = { id: string; name: string; email: string; role: StaffRole };

export type DeliveryZone = { id: string; name: string; fee: number };

export type StoreSettings = {
  name: string;
  phone: string;
  address: string;
  open: boolean;
  /** Dias da semana abertos, 0 = domingo. */
  days: number[];
  opensAt: string; // HH:MM
  closesAt: string; // HH:MM
  prepMinutes: number;
  minOrder: number;
  zones: DeliveryZone[];
  soundAlert: boolean;
};

export interface StoreRepository {
  get(): Promise<StoreSettings>;
  update(patch: Partial<StoreSettings>): Promise<StoreSettings>;
  subscribe(onChange: () => void): () => void;
}

export interface TeamRepository {
  list(): Promise<StaffMember[]>;
  invite(email: string, name: string): Promise<StaffMember>;
  remove(id: string): Promise<void>;
}

export interface ReviewsRepository {
  list(): Promise<Review[]>;
  reply(id: string, reply: string): Promise<Review>;
}

export const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;

export const isValidTime = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

export function formatTimeInput(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}:${d.slice(2)}` : d;
}

/** Id local curto; o banco passará a gerar os ids. */
export const newId = (prefix: string) => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
