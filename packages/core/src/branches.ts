import type { DeliveryZone } from './extras';

/** Filial de uma rede de mercados. Os dois apps leem a mesma lista (depois, do banco). */
export type Branch = {
  id: string;
  name: string;
  description: string;
  icon: string;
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
};

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

// Filiais de demonstração.
export const BRANCHES: Branch[] = [
  {
    id: 'filial-centro',
    name: 'Filial Centro',
    description: 'Aberta 24 horas',
    icon: 'storefront-outline',
    phone: '(41) 99999-0001',
    address: 'Rua Comendador Araújo, 600 - Centro, Curitiba/PR',
    open: true,
    days: ALL_DAYS,
    opensAt: '00:00',
    closesAt: '23:59',
    prepMinutes: 30,
    minOrder: 40,
    zones: [
      { id: 'c1', name: 'Centro', fee: 4.9 },
      { id: 'c2', name: 'São Francisco', fee: 6.9 },
      { id: 'c3', name: 'Alto da XV', fee: 8.9 },
      { id: 'c4', name: 'Batel', fee: 9.9 },
    ],
  },
  {
    id: 'filial-batel',
    name: 'Filial Batel',
    description: 'Seleção premium de carnes e bebidas',
    icon: 'wine-outline',
    phone: '(41) 99999-0002',
    address: 'Av. do Batel, 1230 - Batel, Curitiba/PR',
    open: true,
    days: [1, 2, 3, 4, 5, 6],
    opensAt: '08:00',
    closesAt: '22:00',
    prepMinutes: 35,
    minOrder: 60,
    zones: [
      { id: 'b1', name: 'Batel', fee: 4.9 },
      { id: 'b2', name: 'Bigorrilho', fee: 6.9 },
      { id: 'b3', name: 'Água Verde', fee: 7.9 },
      { id: 'b4', name: 'Centro', fee: 9.9 },
    ],
  },
  {
    id: 'filial-agua-verde',
    name: 'Filial Água Verde',
    description: 'Preço de atacado para grandes encomendas',
    icon: 'flame-outline',
    phone: '(41) 99999-0003',
    address: 'Rua Brasílio Itiberê, 900 - Água Verde, Curitiba/PR',
    open: true,
    days: ALL_DAYS,
    opensAt: '07:00',
    closesAt: '21:00',
    prepMinutes: 40,
    minOrder: 80,
    zones: [
      { id: 'a1', name: 'Água Verde', fee: 0 },
      { id: 'a2', name: 'Batel', fee: 7.9 },
      { id: 'a3', name: 'Portão', fee: 8.9 },
      { id: 'a4', name: 'Rebouças', fee: 9.9 },
    ],
  },
];

export const DEFAULT_BRANCH_ID = BRANCHES[0].id;

export const findBranch = (id: string | undefined) => BRANCHES.find((b) => b.id === id) ?? BRANCHES[0];

export const normalizeNeighborhood = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Taxa de entrega para o bairro; null se a filial não atende. */
export function deliveryFeeFor(branch: Pick<Branch, 'zones'>, neighborhood: string | undefined | null): number | null {
  if (!neighborhood) return null;
  const wanted = normalizeNeighborhood(neighborhood);
  const zone = branch.zones.find((z) => normalizeNeighborhood(z.name) === wanted);
  return zone ? zone.fee : null;
}

export function minDeliveryFee(branch: Pick<Branch, 'zones'>): number | null {
  return branch.zones.length ? Math.min(...branch.zones.map((z) => z.fee)) : null;
}

const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

export function isBranchOpen(branch: Pick<Branch, 'open' | 'days' | 'opensAt' | 'closesAt'>, now = new Date()): boolean {
  if (!branch.open || !branch.days.includes(now.getDay())) return false;
  const t = hhmm(now);
  return t >= branch.opensAt && t < branch.closesAt;
}

/** Texto curto para exibir quando a filial está fechada. */
export function closedReason(branch: Pick<Branch, 'open' | 'days' | 'opensAt' | 'closesAt'>, now = new Date()): string {
  if (!branch.open) return 'Fechada no momento';
  if (!branch.days.includes(now.getDay())) return 'Fechada hoje';
  return hhmm(now) < branch.opensAt ? `Abre às ${branch.opensAt}` : 'Fechada por hoje';
}

export const branchEta = (b: Pick<Branch, 'prepMinutes'>) => ({ min: b.prepMinutes, max: b.prepMinutes + 20 });
