import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '@poro/ui';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { useEffect, useRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useOrders } from '@/hooks/use-data';
import { playAlert } from '@/lib/alert';
import { useBranch } from '@/store/branch';

type IconName = ComponentProps<typeof Ionicons>['name'];

const icon = (name: IconName) =>
  function TabIcon({ color, size }: { color: unknown; size: number }) {
    return <Ionicons name={name} size={size} color={color as string} />;
  };

export default function TabsLayout() {
  const { bottom } = useSafeAreaInsets();
  const { orders, loading } = useOrders();
  const { branches, scope } = useBranch();
  const novos = orders.filter((o) => o.status === 'novo').length;
  const soundOn = (scope === 'todas' ? branches : branches.filter((b) => b.id === scope)).some((b) => b.soundAlert);

  // Alerta quando chega pedido novo (não dispara na carga inicial nem ao trocar de filial).
  const previous = useRef<{ scope: string; count: number } | null>(null);
  useEffect(() => {
    if (loading) return;
    const prev = previous.current;
    if (prev && prev.scope === scope && novos > prev.count && soundOn) playAlert();
    previous.current = { scope, count: novos };
  }, [novos, loading, scope, soundOn]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.textMuted,
        // Poppins tem métricas altas: sem lineHeight e altura explícita o rótulo é cortado.
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 11, lineHeight: 16 },
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.border,
          height: 64 + bottom,
          paddingTop: 6,
          paddingBottom: 8 + bottom,
        },
        tabBarBadgeStyle: { backgroundColor: colors.danger, color: colors.white, fontFamily: fonts.bold },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Painel', tabBarIcon: icon('stats-chart-outline') }} />
      <Tabs.Screen
        name="pedidos"
        options={{ title: 'Pedidos', tabBarBadge: novos > 0 ? novos : undefined, tabBarIcon: icon('list-outline') }}
      />
      <Tabs.Screen name="catalogo" options={{ title: 'Catálogo', tabBarIcon: icon('pricetags-outline') }} />
      <Tabs.Screen name="loja" options={{ title: 'Filial', tabBarIcon: icon('storefront-outline') }} />
      <Tabs.Screen name="conta" options={{ title: 'Conta', tabBarIcon: icon('person-circle-outline') }} />
    </Tabs>
  );
}
