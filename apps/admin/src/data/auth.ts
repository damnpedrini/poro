import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthError, isValidEmail, normalizeEmail } from '@poro/core';
import type { StaffAuthRepository, StaffSession } from '@poro/core';

export const DEMO_ACCOUNT = { email: 'admin@poro.app', password: 'admin123' } as const;

const SESSION_KEY = 'poro:admin-session:v1';
const DEMO_SESSION: StaffSession = { email: DEMO_ACCOUNT.email, storeName: 'Mercado Demo' };

export const authRepo: StaffAuthRepository = {
  async restore() {
    const json = await AsyncStorage.getItem(SESSION_KEY);
    return json ? (JSON.parse(json) as StaffSession) : null;
  },
  async signIn(email, password) {
    if (!isValidEmail(email)) throw new AuthError('Informe um e-mail válido');
    if (normalizeEmail(email) !== DEMO_ACCOUNT.email || password !== DEMO_ACCOUNT.password) {
      throw new AuthError('E-mail ou senha incorretos');
    }
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(DEMO_SESSION));
    return DEMO_SESSION;
  },
  async signOut() {
    await AsyncStorage.removeItem(SESSION_KEY);
  },
};
