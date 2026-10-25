import { Ionicons } from '@expo/vector-icons';
import { formatBRL, formatDateTime, isActiveOrder } from '@poro/core';
import { Card, Chip, colors, EmptyState, fonts, Loading, Screen } from '@poro/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { StatusPill } from '@/components/status-pill';
import { useOrders } from '@/store/data';

export default function Pedidos() {
  const { orders, ready } = useOrders();
  const [tab, setTab] = useState<'ativos' | 'historico'>('ativos');

  const visible = orders.filter((o) => (tab === 'ativos' ? isActiveOrder(o.status) : !isActiveOrder(o.status)));

  return (
    <Screen>
      <Text style={styles.title}>Meus pedidos</Text>
      <View style={styles.chips}>
        <Chip label="Em andamento" active={tab === 'ativos'} onPress={() => setTab('ativos')} />
        <Chip label="Histórico" active={tab === 'historico'} onPress={() => setTab('historico')} />
      </View>

      {!ready ? (
        <Loading />
      ) : visible.length === 0 ? (
        <EmptyState
          icon="receipt-outline"
          title={tab === 'ativos' ? 'Nenhum pedido em andamento' : 'Nenhum pedido no histórico'}
          text="Seus pedidos aparecem aqui."
          action={tab === 'ativos' ? { label: 'Explorar produtos', onPress: () => router.navigate('/explorar') } : undefined}
        />
      ) : (
        visible.map((o) => (
          <Pressable
            key={o.id}
            accessibilityRole="button"
            accessibilityLabel={`Pedido ${o.number}`}
            onPress={() => router.push({ pathname: '/pedido/[id]', params: { id: o.id } })}
            style={({ pressed }) => pressed && { opacity: 0.85 }}>
            <Card style={styles.order}>
              <View style={styles.top}>
                <Text style={styles.number}>Pedido #{o.number}</Text>
                <StatusPill order={o} />
              </View>
              <Text style={styles.store}>{o.storeName}</Text>
              <Text style={styles.items} numberOfLines={1}>
                {o.items.map((i) => i.name).join(', ')}
              </Text>
              <View style={styles.bottom}>
                <View style={styles.meta}>
                  <Ionicons name={o.fulfillment === 'retirada' ? 'walk-outline' : 'bicycle-outline'} size={15} color={colors.textMuted} />
                  <Text style={styles.metaText}>{formatDateTime(o.createdAt)}</Text>
                </View>
                <Text style={styles.total}>{formatBRL(o.total)}</Text>
              </View>
            </Card>
          </Pressable>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.green, marginBottom: 14 },
  chips: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  order: { padding: 16, marginBottom: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  number: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  store: { fontFamily: fonts.semibold, fontSize: 13.5, color: colors.greenDark },
  items: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted, marginTop: 2, marginBottom: 10 },
  bottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
  total: { fontFamily: fonts.extrabold, fontSize: 16, color: colors.greenDark },
});
