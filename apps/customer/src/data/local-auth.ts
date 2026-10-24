import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AuthError,
  isValidEmail,
  MIN_PASSWORD_LENGTH,
  normalizeEmail,
  type CustomerAuthRepository,
  type CustomerProfile,
} from '@poro/core';
import * as Crypto from 'expo-crypto';

// Implementação local (dados no aparelho) para desenvolvimento; será trocada pela do Supabase.

type StoredUser = CustomerProfile & { salt: string; hash: string };

const USERS_KEY = 'poro:users:v1';
const SESSION_KEY = 'poro:session:v1';

export const DEMO_ACCOUNT = { email: 'demo@poro.app', password: 'demo1234' } as const;

const hashPassword = (password: string, salt: string) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);

const toProfile = ({ salt: _salt, hash: _hash, ...profile }: StoredUser): CustomerProfile => profile;

async function loadUsers(): Promise<StoredUser[]> {
  const json = await AsyncStorage.getItem(USERS_KEY);
  const users: StoredUser[] = json ? JSON.parse(json) : [];

  if (!users.some((u) => u.email === DEMO_ACCOUNT.email)) {
    const salt = 'demo-salt';
    users.push({
      id: 'demo-user',
      name: 'Cliente Demo',
      email: DEMO_ACCOUNT.email,
      phone: '(41) 99999-9999',
      address: 'Rua das Flores, 120, Batel',
      salt,
      hash: await hashPassword(DEMO_ACCOUNT.password, salt),
    });
    await saveUsers(users);
  }
  return users;
}

const saveUsers = (users: StoredUser[]) => AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

export const localAuth: CustomerAuthRepository = {
  async restore() {
    const id = await AsyncStorage.getItem(SESSION_KEY);
    const users = await loadUsers();
    const user = id ? users.find((u) => u.id === id) : undefined;
    return user ? toProfile(user) : null;
  },

  async signIn(email, password) {
    const users = await loadUsers();
    const user = users.find((u) => u.email === normalizeEmail(email));
    const ok = user && (await hashPassword(password, user.salt)) === user.hash;
    if (!user || !ok) throw new AuthError('E-mail ou senha incorretos');
    await AsyncStorage.setItem(SESSION_KEY, user.id);
    return toProfile(user);
  },

  async signUp({ name, email, phone, password }) {
    if (name.trim().length < 2) throw new AuthError('Informe seu nome');
    if (!isValidEmail(email)) throw new AuthError('Informe um e-mail válido');
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new AuthError(`A senha deve ter ao menos ${MIN_PASSWORD_LENGTH} caracteres`);
    }
    const users = await loadUsers();
    const normalized = normalizeEmail(email);
    if (users.some((u) => u.email === normalized)) throw new AuthError('Já existe uma conta com este e-mail');

    const salt = Crypto.randomUUID();
    const user: StoredUser = {
      id: Crypto.randomUUID(),
      name: name.trim(),
      email: normalized,
      phone: phone.trim(),
      address: '',
      salt,
      hash: await hashPassword(password, salt),
    };
    await saveUsers([...users, user]);
    await AsyncStorage.setItem(SESSION_KEY, user.id);
    return toProfile(user);
  },

  async updateProfile(patch) {
    const id = await AsyncStorage.getItem(SESSION_KEY);
    const users = await loadUsers();
    const current = users.find((u) => u.id === id);
    if (!current) throw new AuthError('Sessão expirada. Entre novamente.');
    const updated = { ...current, ...patch };
    await saveUsers(users.map((u) => (u.id === current.id ? updated : u)));
    return toProfile(updated);
  },

  async signOut() {
    await AsyncStorage.removeItem(SESSION_KEY);
  },
};
