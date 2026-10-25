export type CardBrand = 'visa' | 'mastercard' | 'elo' | 'amex' | 'outro';

/** Só dados não sensíveis: número completo e CVV nunca são guardados. */
export type SavedCard = {
  id: string;
  brand: CardBrand;
  last4: string;
  holder: string;
  expiry: string; // MM/AA
  isDefault: boolean;
};

export type TransactionKind = 'cashback' | 'uso' | 'reembolso' | 'indicacao' | 'credito';

export type WalletTransaction = {
  id: string;
  kind: TransactionKind;
  /** Positivo = entrada de créditos; negativo = uso. */
  amount: number;
  description: string;
  createdAt: string;
  orderId?: string;
};

export const CASHBACK_RATE = 0.02;
export const REFERRAL_BONUS = 10;

export const BRAND_LABEL: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  elo: 'Elo',
  amex: 'American Express',
  outro: 'Cartão',
};

export const walletBalance = (tx: WalletTransaction[]) =>
  Math.round(tx.reduce((s, t) => s + t.amount, 0) * 100) / 100;

export const cashbackFor = (total: number) => Math.round(total * CASHBACK_RATE * 100) / 100;

export function detectBrand(number: string): CardBrand {
  const n = number.replace(/\D/g, '');
  if (/^4/.test(n)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(n)) return 'mastercard';
  if (/^3[47]/.test(n)) return 'amex';
  if (/^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|6516|6550)/.test(n)) return 'elo';
  return 'outro';
}

export function isValidLuhn(number: string): boolean {
  const digits = number.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

export function formatCardNumber(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 19);
  return d.replace(/(.{4})/g, '$1 ').trim();
}

export function formatExpiry(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export function isValidExpiry(mmaa: string, now = new Date()): boolean {
  const m = /^(\d{2})\/(\d{2})$/.exec(mmaa);
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}
