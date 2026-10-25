import { statusLabel, type Order, type OrderStatus } from '@poro/core';
import { fonts } from '@poro/ui';
import { StyleSheet, Text, View } from 'react-native';

export const STATUS_TONE: Record<OrderStatus, { bg: string; fg: string }> = {
  novo: { bg: '#FFF4E0', fg: '#D68910' },
  preparando: { bg: '#E6F2FD', fg: '#2471A3' },
  saiu: { bg: '#F1E8F7', fg: '#7D3C98' },
  entregue: { bg: '#E8F9F0', fg: '#27A85E' },
  cancelado: { bg: '#FDECEA', fg: '#C0392B' },
};

export function StatusPill({ order }: { order: Pick<Order, 'status' | 'fulfillment'> }) {
  const tone = STATUS_TONE[order.status];
  return (
    <View style={[styles.pill, { backgroundColor: tone.bg }]}>
      <Text style={[styles.text, { color: tone.fg }]}>{statusLabel(order)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { alignSelf: 'flex-start', paddingVertical: 3, paddingHorizontal: 10, borderRadius: 12 },
  text: { fontFamily: fonts.semibold, fontSize: 12 },
});
