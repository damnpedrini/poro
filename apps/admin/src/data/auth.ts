import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthError, isValidEmail, normalizeEmail } from '@poro/core';
import type { StaffAuthRepository, StaffSession } from '@poro/core';

export const NETWORK_NAME = 'Rede Demo';

export const DEMO_ACCOUNT = { email: 'admin@poro.app', password: 'admin123' } as const;
export const DEMO_MANAGER = { email: 'gerente@poro.app', password: 'gerente123' } as const;

const SESSION_KEY = 'poro:admin-session:v2';

const ACCOUNTS: { email: string; password: string; session: StaffSession }[] = [
  {
    ...DEMO_ACCOUNT,
    session: { email: DEMO_ACCOUNT.email, name: 'Dono da Rede', role: 'dono', branchId: null, networkName: NETWORK_NAME },
  },
  {
    ...DEMO_MANAGER,
    session: { email: DEMO_MANAGER.email, name: 'Gerente Batel', role: 'gerente', branchId: 'filial-batel', networkName: NETWORK_NAME },
  },
];

export const authRepo: StaffAuthRepository = {
  async restore() {
    const json = await AsyncStorage.getItem(SESSION_KEY);
    return json ? (JSON.parse(json) as StaffSession) : null;
  },
  async signIn(email, password) {
    if (!isValidEmail(email)) throw new AuthError('Informe um e-mail válido');
    const account = ACCOUNTS.find((a) => a.email === normalizeEmail(email) && a.password === password);
    if (!account) throw new AuthError('E-mail ou senha incorretos');
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(account.session));
    return account.session;
  },
  async signOut() {
    await AsyncStorage.removeItem(SESSION_KEY);
  },
};
