import AsyncStorage from '@react-native-async-storage/async-storage';

/** Valor persistido em AsyncStorage com cache em memória. Os mocks do admin usam isto até haver banco. */
export function persisted<T>(key: string, initial: () => T) {
  let cache: T | undefined;
  let loading: Promise<T> | undefined;

  const get = (): Promise<T> => {
    if (cache !== undefined) return Promise.resolve(cache);
    loading ??= AsyncStorage.getItem(key)
      .then((json) => {
        cache = json ? (JSON.parse(json) as T) : initial();
        return cache;
      })
      .catch(() => {
        cache = initial();
        return cache;
      });
    return loading;
  };

  const set = async (value: T): Promise<void> => {
    cache = value;
    await AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
  };

  return { get, set };
}
