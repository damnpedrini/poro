import { Ionicons } from '@expo/vector-icons';
import { isActiveOrder } from '@poro/core';
import { colors, fonts } from '@poro/ui';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCart } from '@/store/cart';
import { useOrders, useOrderSync } from '@/store/data';

type IconName = ComponentProps<typeof Ionicons>['name'];

const icon = (name: IconName) =>
  function TabIcon({ color, size }: { color: unknown; size: number }) {
    return <Ionicons name={name} size={size} color={color as string} />;
  };

export default function TabsLayout() {
  const { count } = useCart();
  const { bottom } = useSafeAreaInsets();
  const { orders } = useOrders();
  useOrderSync();
  const active = orders.filter((o) => isActiveOrder(o.status)).length;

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
        tabBarBadgeStyle: { backgroundColor: colors.green, color: colors.white, fontFamily: fonts.bold },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: icon('home-outline') }} />
      <Tabs.Screen name="explorar" options={{ title: 'Explorar', tabBarIcon: icon('search-outline') }} />
      <Tabs.Screen
        name="pedidos"
        options={{ title: 'Pedidos', tabBarBadge: active > 0 ? active : undefined, tabBarIcon: icon('receipt-outline') }}
      />
      <Tabs.Screen
        name="carrinho"
        options={{ title: 'Carrinho', tabBarBadge: count > 0 ? count : undefined, tabBarIcon: icon('cart-outline') }}
      />
      <Tabs.Screen name="conta" options={{ title: 'Conta', tabBarIcon: icon('person-circle-outline') }} />
    </Tabs>
  );
}
