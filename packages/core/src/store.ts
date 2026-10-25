export type Store = {
  id: string;
  name: string;
  description: string;
  icon: string;
  deliveryFee: number;
  minOrder: number;
  etaMin: number;
  etaMax: number;
  /** Telefone com DDD, somente dígitos. */
  phone: string;
};

// Lojas de demonstração; virão do banco.
export const STORES: Store[] = [
  {
    id: 'mercado-central',
    name: 'Mercado Central',
    description: 'Mercado de bairro com açougue e padaria',
    icon: 'storefront-outline',
    deliveryFee: 6.9,
    minOrder: 40,
    etaMin: 35,
    etaMax: 50,
    phone: '41999990001',
  },
  {
    id: 'emporio-batel',
    name: 'Empório Batel',
    description: 'Seleção premium de carnes e bebidas',
    icon: 'wine-outline',
    deliveryFee: 9.9,
    minOrder: 80,
    etaMin: 45,
    etaMax: 60,
    phone: '41999990002',
  },
  {
    id: 'atacadao-do-churrasco',
    name: 'Atacadão do Churrasco',
    description: 'Preço de atacado para grandes encomendas',
    icon: 'flame-outline',
    deliveryFee: 0,
    minOrder: 150,
    etaMin: 60,
    etaMax: 90,
    phone: '41999990003',
  },
];

export const DEFAULT_STORE_ID = STORES[0].id;

export const findStore = (id: string | undefined) => STORES.find((s) => s.id === id) ?? STORES[0];
