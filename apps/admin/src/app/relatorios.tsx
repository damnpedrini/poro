import { formatBRL, PAYMENT_LABEL, type PaymentMethod } from '@poro/core';
import { Card, Chip, colors, fonts, Loading, ProductIcon, Screen, SectionTitle } from '@poro/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BranchSwitcher } from '@/components/branch-switcher';
import { useOrders } from '@/hooks/use-data';
import { ADMIN_MAX_WIDTH } from '@/lib/layout';
import { computeStats, PERIOD_LABEL, type Period } from '@/lib/stats';
import { useBranch } from '@/store/branch';

const PERIODS: Period[] = ['hoje', '7d', '30d'];

export default function Relatorios() {
  const { orders, loading } = useOrders();
  const { branches, scope } = useBranch();
  const [period, setPeriod] = useState<Period>('7d');

  if (loading) return <Screen edges={[]} maxWidth={ADMIN_MAX_WIDTH}><Loading /></Screen>;

  const stats = computeStats(orders, period);
  const maxDay = Math.max(1, ...stats.days.map((d) => d.total));

  return (
    <Screen edges={[]} maxWidth={ADMIN_MAX_WIDTH}>
      <BranchSwitcher />

      <View style={styles.chips}>
        {PERIODS.map((p) => (
          <Chip key={p} label={PERIOD_LABEL[p]} active={period === p} onPress={() => setPeriod(p)} />
        ))}
      </View>

      <View style={styles.stats}>
        <Stat label="Faturamento" value={formatBRL(stats.revenue)} />
        <Stat label="Pedidos" value={String(stats.count)} />
        <Stat label="Ticket médio" value={formatBRL(stats.ticket)} />
      </View>
      <Text style={styles.muted}>{stats.canceled} cancelado{stats.canceled === 1 ? '' : 's'} no período (não contam no faturamento).</Text>

      {scope === 'todas' ? (
        <>
          <SectionTitle>Por filial</SectionTitle>
          <Card>
            {branches.map((b, i) => {
              const s = computeStats(orders.filter((o) => o.storeId === b.id), period);
              return (
                <View key={b.id} style={[styles.row, i > 0 && styles.border]}>
                  <Text style={styles.rowName}>{b.name}</Text>
                  <Text style={styles.rowMuted}>{s.count} pedido{s.count === 1 ? '' : 's'}</Text>
                  <Text style={styles.rowValue}>{formatBRL(s.revenue)}</Text>
                </View>
              );
            })}
          </Card>
        </>
      ) : null}

      {stats.days.length > 0 ? (
        <>
          <SectionTitle>Faturamento por dia</SectionTitle>
          <Card>
            <View style={styles.chart}>
              {stats.days.map((d) => (
                <View key={d.label} style={styles.barWrap} accessibilityLabel={`${d.label}: ${formatBRL(d.total)}`}>
                  <View style={[styles.bar, { height: Math.max(3, (d.total / maxDay) * 110) }]} />
                  {stats.days.length <= 7 ? <Text style={styles.barLabel}>{d.label.slice(0, 5)}</Text> : null}
                </View>
              ))}
            </View>
          </Card>
        </>
      ) : null}

      <SectionTitle>Por forma de pagamento</SectionTitle>
      <Card>
        {(Object.keys(stats.byPayment) as PaymentMethod[]).map((m, i) => (
          <View key={m} style={[styles.row, i > 0 && styles.border]}>
            <Text style={styles.rowName}>{PAYMENT_LABEL[m]}</Text>
            <Text style={styles.rowMuted}>{stats.byPayment[m].count} pedido{stats.byPayment[m].count === 1 ? '' : 's'}</Text>
            <Text style={styles.rowValue}>{formatBRL(stats.byPayment[m].total)}</Text>
          </View>
        ))}
      </Card>

      <SectionTitle>Mais vendidos</SectionTitle>
      <Card>
        {stats.top.length === 0 ? (
          <Text style={styles.muted}>Sem vendas no período.</Text>
        ) : (
          stats.top.map((p, i) => (
            <View key={p.name} style={[styles.row, i > 0 && styles.border]}>
              <ProductIcon name={p.icon} size={34} />
              <Text style={styles.rowName}>{p.name}</Text>
              <Text style={styles.rowValue}>{formatBRL(p.revenue)}</Text>
            </View>
          ))
        )}
      </Card>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  stats: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  stat: { flex: 1, padding: 14, marginBottom: 0 },
  statLabel: { fontFamily: fonts.medium, fontSize: 11, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 4 },
  statValue: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.greenDark },
  muted: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted, marginBottom: 8 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 140 },
  barWrap: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  bar: { width: '100%', backgroundColor: colors.green, borderRadius: 3 },
  barLabel: { fontFamily: fonts.regular, fontSize: 10.5, color: colors.textMuted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  border: { borderTopWidth: 1, borderTopColor: colors.border },
  rowName: { flex: 1, fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  rowMuted: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
  rowValue: { fontFamily: fonts.bold, fontSize: 14, color: colors.greenDark },
});
