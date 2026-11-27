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

/** O modo define a qualidade/marca dos produtos; a quantidade depende só do número de pessoas. */
export const MODES: { id: Mode; label: string }[] = [
  { id: 'economico', label: 'Econômico' },
  { id: 'normal', label: 'Normal' },
  { id: 'premium', label: 'Premium' },
];

export type Variant = { name: string; pricePerUnit: number };

/** Alternativas por qualidade, por id de produto. O modo Normal usa o produto do catálogo; sem variante, usa o mesmo produto. */
export const VARIANTS: Record<string, Partial<Record<Exclude<Mode, 'normal'>, Variant>>> = {
  'carne-bovina': { economico: { name: 'Acém / paleta', pricePerUnit: 26.9 }, premium: { name: 'Picanha', pricePerUnit: 79.9 } },
  'linguica-toscana': { economico: { name: 'Linguiça toscana comum', pricePerUnit: 0.024 }, premium: { name: 'Linguiça artesanal', pricePerUnit: 0.048 } },
  'pao-de-alho': { economico: { name: 'Pão de alho tradicional', pricePerUnit: 2.99 }, premium: { name: 'Pão de alho gourmet', pricePerUnit: 6.49 } },
  'cerveja-lata': { economico: { name: 'Cerveja lata econômica', pricePerUnit: 3.79 }, premium: { name: 'Cerveja lata premium', pricePerUnit: 7.9 } },
  'refrigerante-2l': { economico: { name: 'Refrigerante 2L (2ª marca)', pricePerUnit: 5.49 }, premium: { name: 'Refrigerante 2L (marca líder)', pricePerUnit: 9.99 } },
  'costelinha-suina': { economico: { name: 'Costelinha suína comum', pricePerUnit: 22.9 }, premium: { name: 'Costela suína premium', pricePerUnit: 39.9 } },
  'arroz-5kg': { economico: { name: 'Arroz 5kg econômico', pricePerUnit: 19.9 }, premium: { name: 'Arroz 5kg tipo 1 premium', pricePerUnit: 32.9 } },
  'feijao-1kg': { economico: { name: 'Feijão 1kg econômico', pricePerUnit: 6.9 }, premium: { name: 'Feijão 1kg premium', pricePerUnit: 12.9 } },
  'oleo-de-soja': { economico: { name: 'Óleo de soja econômico', pricePerUnit: 5.49 }, premium: { name: 'Azeite extra virgem', pricePerUnit: 34.9 } },
  'queijo-mussarela': { economico: { name: 'Queijo mussarela fatiado', pricePerUnit: 36.9 }, premium: { name: 'Queijo mussarela de búfala', pricePerUnit: 69.9 } },
  'leite-integral': { economico: { name: 'Leite integral econômico', pricePerUnit: 3.99 }, premium: { name: 'Leite integral orgânico', pricePerUnit: 8.9 } },
  tomate: { economico: { name: 'Tomate comum', pricePerUnit: 4.9 }, premium: { name: 'Tomate italiano', pricePerUnit: 11.9 } },
  'pao-frances': { economico: { name: 'Pão francês do dia', pricePerUnit: 10.9 }, premium: { name: 'Pão artesanal', pricePerUnit: 24.9 } },
  'manteiga-200g': { economico: { name: 'Margarina 500g', pricePerUnit: 7.9 }, premium: { name: 'Manteiga francesa 200g', pricePerUnit: 18.9 } },
  'cafe-moido-500g': { economico: { name: 'Café moído 500g tradicional', pricePerUnit: 11.9 }, premium: { name: 'Café especial 500g', pricePerUnit: 29.9 } },
  'ovos-duzia': { economico: { name: 'Ovos brancos (dúzia)', pricePerUnit: 9.9 }, premium: { name: 'Ovos caipira (dúzia)', pricePerUnit: 18.9 } },
  'bolo-simples': { economico: { name: 'Bolo simples de caixa', pricePerUnit: 18.9 }, premium: { name: 'Bolo confeitado', pricePerUnit: 49.9 } },
  croissant: { economico: { name: 'Pão doce', pricePerUnit: 2.5 }, premium: { name: 'Croissant folhado', pricePerUnit: 6.9 } },
  'cerveja-lata-350': { economico: { name: 'Cerveja lata 350ml econômica', pricePerUnit: 3.29 }, premium: { name: 'Cerveja lata 350ml premium', pricePerUnit: 6.9 } },
  'vinho-tinto-750': { economico: { name: 'Vinho tinto de mesa 750ml', pricePerUnit: 24.9 }, premium: { name: 'Vinho tinto reserva 750ml', pricePerUnit: 79.9 } },
  'refrigerante-2l-b': { economico: { name: 'Refrigerante 2L (2ª marca)', pricePerUnit: 5.49 }, premium: { name: 'Refrigerante 2L (marca líder)', pricePerUnit: 9.99 } },
  'agua-mineral': { premium: { name: 'Água mineral premium', pricePerUnit: 4.9 } },
  'suco-de-uva': { economico: { name: 'Néctar de uva', pricePerUnit: 7.9 }, premium: { name: 'Suco de uva integral', pricePerUnit: 16.9 } },
  'energetico-473': { economico: { name: 'Energético 473ml econômico', pricePerUnit: 5.99 }, premium: { name: 'Energético 473ml premium', pricePerUnit: 9.99 } },
};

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
