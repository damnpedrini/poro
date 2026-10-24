export type CustomerProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
};

export type SignUpInput = { name: string; email: string; phone: string; password: string };

export type ProfilePatch = Partial<Pick<CustomerProfile, 'name' | 'phone' | 'address'>>;

export interface CustomerAuthRepository {
  restore(): Promise<CustomerProfile | null>;
  signIn(email: string, password: string): Promise<CustomerProfile>;
  signUp(input: SignUpInput): Promise<CustomerProfile>;
  updateProfile(patch: ProfilePatch): Promise<CustomerProfile>;
  signOut(): Promise<void>;
}

export type StaffSession = { email: string; storeName: string };

export interface StaffAuthRepository {
  restore(): Promise<StaffSession | null>;
  signIn(email: string, password: string): Promise<StaffSession>;
  signOut(): Promise<void>;
}

/** Erro com mensagem segura para exibir ao usuário. */
export class AuthError extends Error {}

export const MIN_PASSWORD_LENGTH = 8;

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
