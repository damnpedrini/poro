import { STATUS_LABEL, type OrderStatus } from '@poro/core';
import { StyleSheet, Text, View } from 'react-native';
import { fonts } from '@poro/ui';

import { STATUS_COLOR } from '@/lib/status';

export function StatusBadge({ status }: { status: OrderStatus }) {
  const c = STATUS_COLOR[status];
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Text style={[styles.text, { color: c.fg }]}>{STATUS_LABEL[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', paddingVertical: 3, paddingHorizontal: 10, borderRadius: 12 },
  text: { fontFamily: fonts.semibold, fontSize: 12 },
});
