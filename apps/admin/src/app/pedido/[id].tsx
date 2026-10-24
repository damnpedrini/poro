import { Ionicons } from '@expo/vector-icons';
import { formatBRL, formatQty, nextStatus, STATUS_LABEL, type Order } from '@poro/core';
import { Button, Card, colors, fonts, Label, ProductIcon, Screen } from '@poro/ui';
import { useLocalSearchParams } from 'expo-router';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { StatusBadge } from '@/components/status-badge';
import { StatusSteps } from '@/components/status-steps';
import { ordersRepo } from '@/data';
import { useOrder } from '@/hooks/use-orders';
import { confirm } from '@/lib/confirm';
import { ADMIN_MAX_WIDTH } from '@/lib/layout';
import { timeAgo } from '@/lib/status';

export default function PedidoDetalhe() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { order, loading } = useOrder(id);

  if (loading || !order) {
    return (
      <Screen edges={[]} maxWidth={ADMIN_MAX_WIDTH}>
        <Text style={styles.muted}>{loading ? 'Carregando…' : 'Pedido não encontrado.'}</Text>
      </Screen>
    );
  }

  return <Details order={order} />;
}

function Details({ order }: { order: Order }) {
  const next = nextStatus(order.status);
  const digits = order.customerPhone.replace(/\D/g, '');
  const canCancel = order.status === 'novo' || order.status === 'preparando';

  return (
    <Screen edges={[]} maxWidth={ADMIN_MAX_WIDTH}>
      <View style={styles.head}>
        <View>
          <Text style={styles.number}>Pedido #{order.number}</Text>
          <Text style={styles.muted}>{timeAgo(order.createdAt)}</Text>
        </View>
        <StatusBadge status={order.status} />
      </View>

      <StatusSteps status={order.status} />

      <Card>
        <Label>Cliente</Label>
        <Text style={styles.value}>{order.customerName}</Text>
        <Text style={styles.valueMuted}>{order.customerPhone}</Text>
        <View style={styles.addressRow}>
          <Ionicons name="location-outline" size={16} color={colors.textMuted} />
          <Text style={[styles.valueMuted, { flex: 1 }]}>{order.address}</Text>
        </View>
        <View style={styles.contactRow}>
          <View style={{ flex: 1 }}>
            <Button variant="ghost" icon="call-outline" title="Ligar" onPress={() => Linking.openURL(`tel:${digits}`)} />
          </View>
          <View style={{ flex: 1 }}>
            <Button icon="logo-whatsapp" title="WhatsApp" onPress={() => Linking.openURL(`https://wa.me/55${digits}`)} />
          </View>
        </View>
      </Card>

      <Card>
        <Label>Itens</Label>
        {order.items.map((i, idx) => (
          <View key={i.productId} style={[styles.row, idx > 0 && styles.rowBorder]}>
            <ProductIcon name={i.icon} />
            <View style={{ flex: 1 }}>
              <Text style={styles.value}>{i.name}</Text>
              <Text style={styles.valueMuted}>{formatQty({ unit: i.unit }, i.qty)}</Text>
            </View>
            <Text style={styles.price}>{formatBRL(i.qty * i.unitPrice)}</Text>
          </View>
        ))}
        <View style={styles.totalRow}>
          <View style={styles.payment}>
            <Ionicons name={order.payment === 'pix' ? 'qr-code-outline' : 'card-outline'} size={18} color={colors.textMuted} />
            <Text style={styles.valueMuted}>{order.payment === 'pix' ? 'PIX' : 'Cartão'}</Text>
          </View>
          <Text style={styles.total}>{formatBRL(order.total)}</Text>
        </View>
      </Card>

      {next && <Button title={`Marcar como: ${STATUS_LABEL[next]}`} onPress={() => ordersRepo.updateStatus(order.id, next)} />}
      {canCancel && (
        <View style={{ marginTop: 12 }}>
          <Button
            variant="danger"
            title="Cancelar pedido"
            onPress={() =>
              confirm('Cancelar pedido', `Cancelar o pedido #${order.number}?`, 'Cancelar pedido', () => {
                ordersRepo.updateStatus(order.id, 'cancelado');
              })
            }
          />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  number: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.text },
  muted: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  value: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  valueMuted: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  addressRow: { flexDirection: 'row', gap: 6, marginTop: 8 },
  contactRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  price: { fontFamily: fonts.bold, fontSize: 14, color: colors.greenDark },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 2, borderTopColor: colors.greenMid },
  payment: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  total: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.greenDark },
});
