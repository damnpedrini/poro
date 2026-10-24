import type { Product } from './catalog';

export function formatBRL(value: number): string {
  const [int, dec] = value.toFixed(2).split('.');
  return `R$ ${int.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${dec}`;
}

export function formatQty(product: Pick<Product, 'unit'>, qty: number): string {
  if (product.unit === 'g') return qty >= 1000 ? `${(qty / 1000).toFixed(1).replace('.', ',')}kg` : `${qty}g`;
  return product.unit === 'un' ? `${qty} un` : `${qty} ${product.unit}`;
}

export function formatPhone(input: string): string {
  const d = input.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
