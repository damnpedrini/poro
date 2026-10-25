export type Address = {
  id: string;
  label: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  isDefault: boolean;
};

export type AddressInput = Omit<Address, 'id' | 'isDefault'>;

export const EMPTY_ADDRESS: AddressInput = {
  label: '',
  cep: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
};

export const onlyDigits = (s: string) => s.replace(/\D/g, '');

export function formatCep(raw: string): string {
  const d = onlyDigits(raw).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

export const isValidCep = (raw: string) => onlyDigits(raw).length === 8;

export function formatAddress(a: Pick<Address, 'street' | 'number' | 'complement' | 'neighborhood' | 'city' | 'state'>): string {
  const line1 = [a.street, a.number].filter(Boolean).join(', ');
  const line2 = [a.complement, a.neighborhood].filter(Boolean).join(' - ');
  const line3 = [a.city, a.state].filter(Boolean).join('/');
  return [line1, line2, line3].filter(Boolean).join(' - ');
}

/** Valida o formulário; retorna mensagens por campo (vazio = ok). */
export function validateAddress(a: AddressInput): Partial<Record<keyof AddressInput, string>> {
  const errors: Partial<Record<keyof AddressInput, string>> = {};
  if (a.label.trim().length < 2) errors.label = 'Dê um nome ao endereço (ex.: Casa)';
  if (!isValidCep(a.cep)) errors.cep = 'CEP inválido';
  if (!a.street.trim()) errors.street = 'Informe a rua';
  if (!a.number.trim()) errors.number = 'Informe o número';
  if (!a.neighborhood.trim()) errors.neighborhood = 'Informe o bairro';
  if (!a.city.trim()) errors.city = 'Informe a cidade';
  if (a.state.trim().length !== 2) errors.state = 'UF com 2 letras';
  return errors;
}

type ViaCepResponse = { erro?: boolean; logradouro?: string; bairro?: string; localidade?: string; uf?: string };

/** Consulta o ViaCEP; retorna null se o CEP não existir ou a rede falhar. */
export async function lookupCep(raw: string): Promise<Partial<AddressInput> | null> {
  if (!isValidCep(raw)) return null;
  try {
    const res = await fetch(`https://viacep.com.br/ws/${onlyDigits(raw)}/json/`);
    if (!res.ok) return null;
    const data = (await res.json()) as ViaCepResponse;
    if (data.erro) return null;
    return {
      street: data.logradouro ?? '',
      neighborhood: data.bairro ?? '',
      city: data.localidade ?? '',
      state: data.uf ?? '',
    };
  } catch {
    return null;
  }
}
