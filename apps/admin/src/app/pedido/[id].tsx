import { Ionicons } from '@expo/vector-icons';
import {
  CANCEL_REASONS,
  formatBRL,
  formatDateTime,
  formatQty,
  formatTime,
  nextStatus,
  PAYMENT_LABEL,
  STATUS_LABEL,
  SUBSTITUTION_LABEL,
  type Order,
} from '@poro/core';
import { Button, Card, Chip, colors, fonts, Label, Notice, ProductIcon, Screen, StarRating } from '@poro/ui';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { StatusBadge } from '@/components/status-badge';
import { StatusSteps } from '@/components/status-steps';
import { ordersRepo } from '@/data';
import { useOrder } from '@/hooks/use-data';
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
  const pickup = order.fulfillment === 'retirada';

  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState<string>(CANCEL_REASONS[0]);
  const [error, setError] = useState('');

  const run = async (action: () => Promise<unknown>) => {
    setError('');
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível atualizar o pedido');
    }
  };

  return (
    <Screen edges={[]} maxWidth={ADMIN_MAX_WIDTH}>
      <View style={styles.head}>
        <View>
          <Text style={styles.number}>Pedido #{order.number}</Text>
          <Text style={styles.muted}>
            {formatDateTime(order.createdAt)}  ·  {timeAgo(order.createdAt)}
          </Text>
          {order.storeName ? <Text style={styles.branch}>{order.storeName}</Text> : null}
        </View>
        <StatusBadge status={order.status} />
      </View>

      <StatusSteps status={order.status} />

      {order.status === 'cancelado' ? <Notice kind="error">Cancelado{order.cancelReason ? `: ${order.cancelReason}` : ''}.</Notice> : null}
      {order.scheduledFor ? <Notice kind="warning">Pedido agendado para {formatTime(order.scheduledFor)}.</Notice> : null}

      <Card>
        <Label>Cliente</Label>
        <Text style={styles.value}>{order.customerName}</Text>
        <Text style={styles.valueMuted}>{order.customerPhone}</Text>
        <View style={styles.addressRow}>
          <Ionicons name={pickup ? 'walk-outline' : 'location-outline'} size={16} color={colors.textMuted} />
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
              <Text style={styles.valueMuted}>
                {formatQty({ unit: i.unit }, i.qty)}
                {i.note ? `  ·  Obs.: ${i.note}` : ''}
              </Text>
            </View>
            <Text style={styles.price}>{formatBRL(i.qty * i.unitPrice)}</Text>
          </View>
        ))}
        <View style={styles.sumBlock}>
          <Sum label="Subtotal" value={formatBRL(order.subtotal)} />
          <Sum label={pickup ? 'Retirada' : 'Entrega'} value={order.deliveryFee === 0 ? 'Grátis' : formatBRL(order.deliveryFee)} />
          {order.creditsUsed > 0 ? <Sum label="Saldo Poró" value={`− ${formatBRL(order.creditsUsed)}`} /> : null}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.total}>{formatBRL(order.total)}</Text>
          </View>
        </View>
      </Card>

      <Card>
        <Label>Pagamento e preferências</Label>
        <Sum label="Pagamento" value={order.paymentLabel ?? PAYMENT_LABEL[order.payment]} />
        {order.changeFor ? <Sum label="Troco para" value={formatBRL(order.changeFor)} /> : null}
        <Sum label="Se faltar item" value={SUBSTITUTION_LABEL[order.substitution]} />
        {order.notes ? <Sum label="Observações" value={order.notes} /> : null}
      </Card>

      {order.rating ? (
        <Card>
          <Label>Avaliação do cliente</Label>
          <StarRating value={order.rating.stars} size={22} />
          {order.rating.comment ? <Text style={[styles.valueMuted, { marginTop: 8 }]}>{order.rating.comment}</Text> : null}
        </Card>
      ) : null}

      {error ? <Notice kind="error">{error}</Notice> : null}

      {next ? (
        <Button
          title={`Marcar como: ${pickup && next === 'saiu' ? 'Pronto para retirada' : STATUS_LABEL[next]}`}
          onPress={() => run(() => ordersRepo.updateStatus(order.id, next))}
        />
      ) : null}

      {canCancel && !cancelling ? (
        <View style={{ marginTop: 12 }}>
          <Button variant="danger" title="Cancelar pedido" onPress={() => setCancelling(true)} />
        </View>
      ) : null}

      {cancelling ? (
        <Card style={{ marginTop: 12 }}>
          <Label>Motivo do cancelamento</Label>
          <View style={styles.chips}>
            {CANCEL_REASONS.map((r) => (
              <Chip key={r} label={r} active={reason === r} onPress={() => setReason(r)} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Button variant="ghost" title="Voltar" onPress={() => setCancelling(false)} />
            </View>
            <View style={{ flex: 2 }}>
              <Button
                variant="danger"
                title="Confirmar cancelamento"
                onPress={() => run(() => ordersRepo.updateStatus(order.id, 'cancelado', reason)).then(() => setCancelling(false))}
              />
            </View>
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

function Sum({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.sum}>
      <Text style={styles.valueMuted}>{label}</Text>
      <Text style={styles.sumValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  number: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.text },
  muted: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  branch: { fontFamily: fonts.semibold, fontSize: 13, color: colors.greenDark, marginTop: 2 },
  value: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  valueMuted: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  addressRow: { flexDirection: 'row', gap: 6, marginTop: 8 },
  contactRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  price: { fontFamily: fonts.bold, fontSize: 14, color: colors.greenDark },
  sumBlock: { marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border },
  sum: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 4 },
  sumValue: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text, flexShrink: 1, textAlign: 'right' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, paddingTop: 10, borderTopWidth: 2, borderTopColor: colors.greenMid },
  totalLabel: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  total: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.greenDark },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
});
