export type Category = 'churrasco' | 'casa' | 'padaria' | 'bebidas';
export type Mode = 'economico' | 'normal' | 'premium';
export type Unit = 'kg' | 'g' | 'un' | 'pct' | 'L' | 'dz';

export type Product = {
  id: string;
  /** Produtos de categorias diferentes com o mesmo grupo contam uma vez só ao combinar categorias. */
  group?: string;
  /** Nome de um ícone Ionicons. */
  icon: string;
  name: string;
  unit: Unit;
  basePerPerson: number;
  pricePerUnit: number;
};

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'churrasco', label: 'Churrasco' },
  { id: 'casa', label: 'Casa' },
  { id: 'padaria', label: 'Padaria' },
  { id: 'bebidas', label: 'Bebidas' },
];

export const MODES: { id: Mode; label: string; multiplier: number }[] = [
  { id: 'economico', label: 'Econômico', multiplier: 0.8 },
  { id: 'normal', label: 'Normal', multiplier: 1 },
  { id: 'premium', label: 'Premium', multiplier: 1.3 },
];

export const PRODUCTS: Record<Category, Product[]> = {
  churrasco: [
    { id: 'carne-bovina', icon: 'flame-outline', name: 'Carne bovina', unit: 'kg', basePerPerson: 0.4, pricePerUnit: 33.29 },
    { id: 'linguica-toscana', icon: 'flame-outline', name: 'Linguiça toscana', unit: 'g', basePerPerson: 100, pricePerUnit: 0.031 },
    { id: 'pao-de-alho', icon: 'restaurant-outline', name: 'Pão de alho', unit: 'un', basePerPerson: 1, pricePerUnit: 3.99 },
    { id: 'cerveja-lata', group: 'cerveja', icon: 'beer-outline', name: 'Cerveja lata', unit: 'un', basePerPerson: 3, pricePerUnit: 4.99 },
    { id: 'refrigerante-2l', group: 'refrigerante', icon: 'beaker-outline', name: 'Refrigerante 2L', unit: 'un', basePerPerson: 0.33, pricePerUnit: 7.99 },
    { id: 'costelinha-suina', icon: 'flame-outline', name: 'Costelinha suína', unit: 'kg', basePerPerson: 0.2, pricePerUnit: 28.9 },
  ],
  casa: [
    { id: 'arroz-5kg', icon: 'basket-outline', name: 'Arroz 5kg', unit: 'pct', basePerPerson: 0.2, pricePerUnit: 24.9 },
    { id: 'feijao-1kg', icon: 'basket-outline', name: 'Feijão 1kg', unit: 'pct', basePerPerson: 0.25, pricePerUnit: 8.9 },
    { id: 'oleo-de-soja', icon: 'flask-outline', name: 'Óleo de soja', unit: 'un', basePerPerson: 0.15, pricePerUnit: 6.99 },
    { id: 'queijo-mussarela', icon: 'pizza-outline', name: 'Queijo mussarela', unit: 'kg', basePerPerson: 0.15, pricePerUnit: 45.9 },
    { id: 'leite-integral', icon: 'water-outline', name: 'Leite integral', unit: 'L', basePerPerson: 0.5, pricePerUnit: 4.99 },
    { id: 'tomate', icon: 'nutrition-outline', name: 'Tomate', unit: 'kg', basePerPerson: 0.3, pricePerUnit: 6.9 },
  ],
  padaria: [
    { id: 'pao-frances', icon: 'restaurant-outline', name: 'Pão francês', unit: 'kg', basePerPerson: 0.15, pricePerUnit: 12.9 },
    { id: 'manteiga-200g', icon: 'cube-outline', name: 'Manteiga 200g', unit: 'pct', basePerPerson: 0.2, pricePerUnit: 9.9 },
    { id: 'cafe-moido-500g', icon: 'cafe-outline', name: 'Café moído 500g', unit: 'pct', basePerPerson: 0.15, pricePerUnit: 14.9 },
    { id: 'ovos-duzia', icon: 'egg-outline', name: 'Ovos (dúzia)', unit: 'dz', basePerPerson: 0.3, pricePerUnit: 11.9 },
    { id: 'bolo-simples', icon: 'ice-cream-outline', name: 'Bolo simples', unit: 'un', basePerPerson: 0.1, pricePerUnit: 28.9 },
    { id: 'croissant', icon: 'restaurant-outline', name: 'Croissant', unit: 'un', basePerPerson: 1, pricePerUnit: 3.5 },
  ],
  bebidas: [
    { id: 'cerveja-lata-350', group: 'cerveja', icon: 'beer-outline', name: 'Cerveja lata 350ml', unit: 'un', basePerPerson: 3, pricePerUnit: 3.99 },
    { id: 'vinho-tinto-750', icon: 'wine-outline', name: 'Vinho tinto 750ml', unit: 'un', basePerPerson: 0.3, pricePerUnit: 32.9 },
    { id: 'refrigerante-2l-b', group: 'refrigerante', icon: 'beaker-outline', name: 'Refrigerante 2L', unit: 'un', basePerPerson: 0.5, pricePerUnit: 7.99 },
    { id: 'agua-mineral', icon: 'water-outline', name: 'Água mineral', unit: 'un', basePerPerson: 1.5, pricePerUnit: 2.5 },
    { id: 'suco-de-uva', icon: 'beaker-outline', name: 'Suco de uva', unit: 'L', basePerPerson: 0.3, pricePerUnit: 11.9 },
    { id: 'energetico-473', icon: 'flash-outline', name: 'Energético 473ml', unit: 'un', basePerPerson: 0.5, pricePerUnit: 7.99 },
  ],
};

/** IDs de produtos do catálogo que combinam com cada categoria (só aparecem se ainda não estiverem na lista). */
export const SUGGESTIONS: Record<Category, string[]> = {
  churrasco: ['agua-mineral', 'vinho-tinto-750', 'queijo-mussarela', 'tomate', 'pao-frances'],
  casa: ['ovos-duzia', 'pao-frances', 'manteiga-200g', 'agua-mineral'],
  padaria: ['leite-integral', 'queijo-mussarela', 'suco-de-uva'],
  bebidas: ['queijo-mussarela', 'linguica-toscana', 'pao-de-alho'],
};
