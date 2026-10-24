import type { OrderStatus } from '@poro/core';

export const STATUS_COLOR: Record<OrderStatus, { bg: string; fg: string }> = {
  novo: { bg: '#FFF4E0', fg: '#D68910' },
  preparando: { bg: '#E6F2FD', fg: '#2471A3' },
  saiu: { bg: '#F1E8F7', fg: '#7D3C98' },
  entregue: { bg: '#E8F9F0', fg: '#27A85E' },
  cancelado: { bg: '#FDECEA', fg: '#C0392B' },
};

export function timeAgo(iso: string): string {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  return h < 24 ? `há ${h} h` : `há ${Math.floor(h / 24)} d`;
}
