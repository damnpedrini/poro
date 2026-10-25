import { Ionicons } from '@expo/vector-icons';
import { formatBRL, STATUS_LABEL, type OrderStatus } from '@poro/core';
import { Card, Chip, colors, fonts, Screen } from '@poro/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BranchSwitcher } from '@/components/branch-switcher';
import { StatusBadge } from '@/components/status-badge';
import { useOrders } from '@/hooks/use-data';
import { ADMIN_MAX_WIDTH } from '@/lib/layout';
import { timeAgo } from '@/lib/status';
import { useAuth } from '@/store/auth';
import { useBranch } from '@/store/branch';

type Filter = OrderStatus | 'todos';
const FILTERS: Filter[] = ['todos', 'novo', 'preparando', 'saiu', 'entregue', 'cancelado'];

export default function Pedidos() {
  const { session } = useAuth();
  const { scope, branch } = useBranch();
  const { orders, loading } = useOrders();
  const [filter, setFilter] = useState<Filter>('todos');

  const countOf = (f: Filter) => (f === 'todos' ? orders.length : orders.filter((o) => o.status === f).length);
  const visible = filter === 'todos' ? orders : orders.filter((o) => o.status === filter);

  const novos = countOf('novo');
  const emAndamento = countOf('preparando') + countOf('saiu');
  const faturado = orders.filter((o) => o.status !== 'cancelado').reduce((s, o) => s + o.total, 0);

  return (
    <Screen maxWidth={ADMIN_MAX_WIDTH}>
      <Text style={styles.title}>Pedidos</Text>
      <Text style={styles.store}>
        {session?.networkName}
        {branch ? `  ·  ${branch.name}` : '  ·  Todas as filiais'}
      </Text>

      <BranchSwitcher />

      <View style={styles.stats}>
        <Stat label="Novos" value={String(novos)} highlight={novos > 0} />
        <Stat label="Em andamento" value={String(emAndamento)} />
        <Stat label="Faturado" value={formatBRL(faturado)} />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll} contentContainerStyle={styles.chips}>
        {FILTERS.map((f) => (
          <FilterChip
            key={f}
            label={`${f === 'todos' ? 'Todos' : STATUS_LABEL[f]} (${countOf(f)})`}
            active={filter === f}
            onPress={() => setFilter(f)}
          />
        ))}
      </ScrollView>

      {!loading && visible.length === 0 && (
        <View style={styles.empty}>
          <Ionicons name="receipt-outline" size={40} color={colors.greenMid} />
          <Text style={styles.emptyText}>Nenhum pedido neste filtro.</Text>
        </View>
      )}

      {visible.map((o) => (
        <Pressable
          key={o.id}
          accessibilityRole="button"
          accessibilityLabel={`Pedido ${o.number} de ${o.customerName}`}
          onPress={() => router.push({ pathname: '/pedido/[id]', params: { id: o.id } })}
          style={({ pressed }) => pressed && { opacity: 0.85 }}>
          <Card style={styles.order}>
            <View style={styles.top}>
              <Text style={styles.number}>#{o.number}</Text>
              <Text style={styles.time}>{timeAgo(o.createdAt)}</Text>
            </View>
            <Text style={styles.customer}>{o.customerName}</Text>
            <View style={styles.addressRow}>
              <Ionicons name={o.fulfillment === 'retirada' ? 'walk-outline' : 'location-outline'} size={14} color={colors.textMuted} />
              <Text style={styles.address} numberOfLines={1}>
                {o.address}
              </Text>
            </View>
            {scope === 'todas' && o.storeName ? <Text style={styles.branchTag}>{o.storeName}</Text> : null}
            <View style={styles.bottom}>
              <StatusBadge status={o.status} />
              <View style={styles.meta}>
                <Ionicons name={o.payment === 'pix' ? 'qr-code-outline' : o.payment === 'cartao' ? 'card-outline' : 'cash-outline'} size={15} color={colors.textMuted} />
                <Text style={styles.metaText}>
                  {o.items.length} {o.items.length === 1 ? 'item' : 'itens'}
                </Text>
              </View>
              <Text style={styles.total}>{formatBRL(o.total)}</Text>
            </View>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <Card style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, highlight && { color: colors.danger }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </Card>
  );
}

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Chip label={label} active={active} onPress={onPress} />
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.text },
  store: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.textMuted, marginBottom: 14 },
  stats: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  stat: { flex: 1, padding: 14, marginBottom: 0 },
  statLabel: { fontFamily: fonts.medium, fontSize: 11.5, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 4 },
  statValue: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.greenDark },
  chipScroll: { marginBottom: 16, flexGrow: 0 },
  chips: { gap: 8, paddingRight: 4 },
  empty: { alignItems: 'center', paddingVertical: 40, gap: 8 },
  emptyText: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  order: { padding: 16, marginBottom: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  number: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  time: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
  customer: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  addressRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2, marginBottom: 6 },
  address: { flex: 1, fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  branchTag: { fontFamily: fonts.semibold, fontSize: 12, color: colors.greenDark, marginBottom: 8 },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  meta: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
  total: { fontFamily: fonts.extrabold, fontSize: 16, color: colors.greenDark },
});
