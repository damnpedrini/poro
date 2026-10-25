import type { CustomerProfile, ProfilePatch, SignUpInput } from '@poro/core';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { authRepo } from '@/data';

type AuthContextValue = {
  user: CustomerProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  updateProfile: (patch: ProfilePatch) => Promise<void>;
  changePassword: (current: string, next: string) => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authRepo
      .restore()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setUser(await authRepo.signIn(email, password));
  }, []);

  const signUp = useCallback(async (input: SignUpInput) => {
    setUser(await authRepo.signUp(input));
  }, []);

  const updateProfile = useCallback(async (patch: ProfilePatch) => {
    setUser(await authRepo.updateProfile(patch));
  }, []);

  const changePassword = useCallback((current: string, next: string) => authRepo.changePassword(current, next), []);

  const deleteAccount = useCallback(async (password: string) => {
    await authRepo.deleteAccount(password);
    setUser(null);
  }, []);

  const signOut = useCallback(async () => {
    await authRepo.signOut();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, signIn, signUp, updateProfile, changePassword, deleteAccount, signOut }),
    [user, loading, signIn, signUp, updateProfile, changePassword, deleteAccount, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>');
  return ctx;
}
