import type { OrderStatus } from '@poro/core';
import { colors, fonts } from '@poro/ui';
import { StyleSheet, Text, View } from 'react-native';

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'novo', label: 'Novo' },
  { status: 'preparando', label: 'Preparo' },
  { status: 'saiu', label: 'Entrega' },
  { status: 'entregue', label: 'Entregue' },
];

export function StatusSteps({ status }: { status: OrderStatus }) {
  if (status === 'cancelado') return null;
  const current = STEPS.findIndex((s) => s.status === status);

  return (
    <View style={styles.row}>
      {STEPS.map((s, i) => (
        <View key={s.status} style={styles.step}>
          <View style={[styles.bar, i <= current && styles.barDone]} />
          <Text style={[styles.label, i <= current && styles.labelDone]}>{s.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6, marginBottom: 16 },
  step: { flex: 1 },
  bar: { height: 5, borderRadius: 3, backgroundColor: colors.border, marginBottom: 6 },
  barDone: { backgroundColor: colors.green },
  label: { fontFamily: fonts.medium, fontSize: 11.5, color: colors.textMuted },
  labelDone: { color: colors.greenDark },
});
