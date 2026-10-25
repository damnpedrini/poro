import { Ionicons } from '@expo/vector-icons';
import { formatBRL, isActiveOrder } from '@poro/core';
import { Card, colors, fonts, ListRow, Loading, ProductIcon, Screen, SectionTitle, StarRating } from '@poro/ui';
import { router } from 'expo-router';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { useOrders, useReviews, useStoreSettings } from '@/hooks/use-data';
import { ADMIN_MAX_WIDTH } from '@/lib/layout';
import { computeStats } from '@/lib/stats';

export default function Painel() {
  const { orders, loading } = useOrders();
  const { settings, update } = useStoreSettings();
  const { reviews } = useReviews();

  if (loading || !settings) return <Screen maxWidth={ADMIN_MAX_WIDTH}><Loading /></Screen>;

  const stats = computeStats(orders, 'hoje');
  const novos = orders.filter((o) => o.status === 'novo').length;
  const andamento = orders.filter((o) => isActiveOrder(o.status) && o.status !== 'novo').length;
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.stars, 0) / reviews.length : 0;

  return (
    <Screen maxWidth={ADMIN_MAX_WIDTH}>
      <Text style={styles.title}>Painel</Text>
      <Text style={styles.store}>{settings.name}</Text>

      <Card style={styles.openCard}>
        <View style={[styles.dot, { backgroundColor: settings.open ? colors.green : colors.danger }]} />
        <View style={{ flex: 1 }}>
          <Text style={styles.openTitle}>{settings.open ? 'Loja aberta' : 'Loja fechada'}</Text>
          <Text style={styles.openSub}>{settings.open ? `Recebendo pedidos até ${settings.closesAt}` : 'Clientes não conseguem pedir'}</Text>
        </View>
        <Switch
          accessibilityLabel="Loja aberta"
          value={settings.open}
          onValueChange={(open) => {
            update({ open });
          }}
          trackColor={{ true: colors.green, false: colors.border }}
        />
      </Card>

      <View style={styles.stats}>
        <Stat label="Faturado hoje" value={formatBRL(stats.revenue)} />
        <Stat label="Pedidos hoje" value={String(stats.count)} />
        <Stat label="Ticket médio" value={formatBRL(stats.ticket)} />
      </View>
      <View style={styles.stats}>
        <Stat label="Novos" value={String(novos)} danger={novos > 0} onPress={() => router.navigate('/pedidos')} />
        <Stat label="Em andamento" value={String(andamento)} onPress={() => router.navigate('/pedidos')} />
        <Stat label="Cancelados hoje" value={String(stats.canceled)} />
      </View>

      <SectionTitle>Mais vendidos hoje</SectionTitle>
      <Card style={styles.group}>
        {stats.top.length === 0 ? (
          <Text style={styles.empty}>Ainda sem vendas hoje.</Text>
        ) : (
          stats.top.map((p, i) => (
            <View key={p.name} style={[styles.topRow, i > 0 && styles.border]}>
              <ProductIcon name={p.icon} size={36} />
              <Text style={styles.topName}>{p.name}</Text>
              <Text style={styles.topValue}>{formatBRL(p.revenue)}</Text>
            </View>
          ))
        )}
      </Card>

      <SectionTitle>Atalhos</SectionTitle>
      <Card style={styles.group}>
        <ListRow first icon="bar-chart-outline" title="Relatórios" subtitle="Faturamento por período" onPress={() => router.push('/relatorios')} />
        <ListRow
          icon="star-outline"
          title="Avaliações"
          subtitle={reviews.length ? `Média ${avg.toFixed(1).replace('.', ',')} em ${reviews.length} avaliações` : 'Sem avaliações'}
          right={reviews.length ? <StarRating value={Math.round(avg)} size={16} /> : undefined}
          onPress={() => router.push('/avaliacoes')}
        />
        <ListRow icon="people-outline" title="Equipe" onPress={() => router.push('/equipe')} />
      </Card>
    </Screen>
  );
}

function Stat({ label, value, danger, onPress }: { label: string; value: string; danger?: boolean; onPress?: () => void }) {
  return (
    <Card style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <View style={styles.statRow}>
        <Text style={[styles.statValue, danger && { color: colors.danger }]} numberOfLines={1} adjustsFontSizeToFit>
          {value}
        </Text>
        {onPress ? <Ionicons name="chevron-forward" size={14} color={colors.textMuted} onPress={onPress} /> : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.text },
  store: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.textMuted, marginBottom: 16 },
  openCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  openTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  openSub: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
  stats: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  stat: { flex: 1, padding: 14, marginBottom: 0 },
  statLabel: { fontFamily: fonts.medium, fontSize: 11, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 4 },
  statRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 },
  statValue: { fontFamily: fonts.extrabold, fontSize: 19, color: colors.greenDark, flexShrink: 1 },
  group: { paddingVertical: 2, paddingHorizontal: 14, marginBottom: 14 },
  empty: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.textMuted, paddingVertical: 16, textAlign: 'center' },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  border: { borderTopWidth: 1, borderTopColor: colors.border },
  topName: { flex: 1, fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  topValue: { fontFamily: fonts.bold, fontSize: 14, color: colors.greenDark },
});
