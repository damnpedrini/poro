import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const KEY = 'poro:onboarded:v1';

type OnboardingValue = { loading: boolean; done: boolean; finish: () => void };

const OnboardingContext = createContext<OnboardingValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [done, setDone] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => setDone(v === '1'))
      .catch(() => setDone(true))
      .finally(() => setLoading(false));
  }, []);

  const finish = useCallback(() => {
    setDone(true);
    AsyncStorage.setItem(KEY, '1').catch(() => {});
  }, []);

  const value = useMemo(() => ({ loading, done, finish }), [loading, done, finish]);
  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding(): OnboardingValue {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding deve ser usado dentro de <OnboardingProvider>');
  return ctx;
}
