import type { StoreSettings } from '@poro/core';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { storeRepo } from '@/data';
import { useAuth } from '@/store/auth';

export type Scope = string | 'todas';

type BranchContextValue = {
  branches: StoreSettings[];
  loading: boolean;
  scope: Scope;
  setScope: (scope: Scope) => void;
  /** Filial ativa; null quando o escopo é a rede toda. */
  branch: StoreSettings | null;
  /** Só o dono da rede troca de filial. */
  canSwitch: boolean;
};

const BranchContext = createContext<BranchContextValue | null>(null);
const NONE: StoreSettings[] = [];

export function BranchProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [branches, setBranches] = useState<StoreSettings[]>(NONE);
  const [loading, setLoading] = useState(true);
  const [chosen, setChosen] = useState<Scope>('todas');

  useEffect(() => {
    if (!session) return;
    let alive = true;
    const load = () =>
      storeRepo.list().then((list) => {
        if (!alive) return;
        setBranches(list);
        setLoading(false);
      });
    load();
    const unsubscribe = storeRepo.subscribe(load);
    return () => {
      alive = false;
      unsubscribe();
    };
  }, [session]);

  const locked = session?.branchId ?? null;
  const scope: Scope = locked ?? chosen;

  const value = useMemo<BranchContextValue>(
    () => ({
      branches,
      loading,
      scope,
      setScope: setChosen,
      branch: scope === 'todas' ? null : (branches.find((b) => b.id === scope) ?? null),
      canSwitch: !locked,
    }),
    [branches, loading, scope, locked],
  );

  return <BranchContext.Provider value={value}>{children}</BranchContext.Provider>;
}

export function useBranch(): BranchContextValue {
  const ctx = useContext(BranchContext);
  if (!ctx) throw new Error('useBranch deve ser usado dentro de <BranchProvider>');
  return ctx;
}
