import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useSyncExternalStore } from 'react';

import { USER_DATA_PREFIX } from '@/data/local-auth';
import { useAuth } from '@/store/auth';

// Cache em memória + AsyncStorage, isolado por usuário. Os valores `initial` devem ser constantes estáveis.

const cache = new Map<string, unknown>();
const loaded = new Set<string>();
const loading = new Set<string>();
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

function load(key: string) {
  if (loaded.has(key) || loading.has(key)) return;
  loading.add(key);
  AsyncStorage.getItem(key)
    .then((json) => {
      if (json != null && !cache.has(key)) cache.set(key, JSON.parse(json));
    })
    .catch(() => {})
    .finally(() => {
      loading.delete(key);
      loaded.add(key);
      emit();
    });
}

export function useUserData<T>(name: string, initial: T): [T, (update: T | ((prev: T) => T)) => void, boolean] {
  const { user } = useAuth();
  const key = user ? `${USER_DATA_PREFIX}${user.id}:${name}` : null;

  const value = useSyncExternalStore(
    subscribe,
    () => (key && cache.has(key) ? (cache.get(key) as T) : initial),
    () => initial,
  );
  const ready = useSyncExternalStore(
    subscribe,
    () => (key ? loaded.has(key) : false),
    () => false,
  );

  useEffect(() => {
    if (key) load(key);
  }, [key]);

  const set = useCallback(
    (update: T | ((prev: T) => T)) => {
      if (!key) return;
      const prev = cache.has(key) ? (cache.get(key) as T) : initial;
      const next = typeof update === 'function' ? (update as (p: T) => T)(prev) : update;
      cache.set(key, next);
      AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {});
      emit();
    },
    [key, initial],
  );

  return [value, set, ready];
}
