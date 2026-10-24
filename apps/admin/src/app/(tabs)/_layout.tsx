import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '@poro/ui';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

import { useOrders } from '@/hooks/use-orders';

type IconName = ComponentProps<typeof Ionicons>['name'];

const icon = (name: IconName) =>
  function TabIcon({ color, size }: { color: unknown; size: number }) {
    return <Ionicons name={name} size={size} color={color as string} />;
  };

export default function TabsLayout() {
  const { orders } = useOrders();
  const novos = orders.filter((o) => o.status === 'novo').length;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 11 },
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border },
        tabBarBadgeStyle: { backgroundColor: colors.danger, color: colors.white, fontFamily: fonts.bold },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Pedidos', tabBarBadge: novos > 0 ? novos : undefined, tabBarIcon: icon('list-outline') }}
      />
      <Tabs.Screen name="catalogo" options={{ title: 'Catálogo', tabBarIcon: icon('pricetags-outline') }} />
      <Tabs.Screen name="conta" options={{ title: 'Conta', tabBarIcon: icon('person-circle-outline') }} />
    </Tabs>
  );
}
