import { Ionicons } from '@expo/vector-icons';
import {
  branchEta,
  customerCanCancel,
  findBranch,
  findProduct,
  formatBRL,
  formatDateTime,
  formatQty,
  formatTime,
  isActiveOrder,
  PAYMENT_LABEL,
  SUBSTITUTION_LABEL,
  type Order,
  type OrderStatus,
} from '@poro/core';
import { Button, Card, colors, EmptyState, Field, fonts, Label, Loading, Notice, ProductIcon, Screen, StarRating } from '@poro/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Platform, StyleSheet, Text, View } from 'react-native';

import { StatusPill } from '@/components/status-pill';
import { useToast } from '@/components/toast';
import { useCart } from '@/store/cart';
import { useNotifications, useOrders, useWallet } from '@/store/data';

const STEPS: OrderStatus[] = ['novo', 'preparando', 'saiu', 'entregue'];

export default function PedidoDetalhe() {
  const { id, novo } = useLocalSearchParams<{ id: string; novo?: string }>();
  const { orders, ready } = useOrders();
  const order = orders.find((o) => o.id === id);

  if (!ready) return <Screen edges={[]}><Loading /></Screen>;
  if (!order) {
    return (
      <Screen edges={[]}>
        <EmptyState icon="alert-circle-outline" title="Pedido não encontrado" action={{ label: 'Ver meus pedidos', onPress: () => router.replace('/pedidos') }} />
      </Screen>
    );
  }
  return <Details order={order} justPlaced={novo === '1'} />;
}

function stepLabels(order: Order): string[] {
  return ['Recebido', 'Preparando', order.fulfillment === 'retirada' ? 'Pronto' : 'A caminho', order.fulfillment === 'retirada' ? 'Retirado' : 'Entregue'];
}

function Details({ order, justPlaced }: { order: Order; justPlaced: boolean }) {
  const { update } = useOrders();
  const { replaceAll } = useCart();
  const { addTransaction } = useWallet();
  const { push } = useNotifications();
  const toast = useToast();
  const store = findBranch(order.storeId);
  const phoneDigits = store.phone.replace(/\D/g, '');
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');

  const active = isActiveOrder(order.status);
  const current = STEPS.indexOf(order.status);
  const labels = stepLabels(order);

  const cancel = () => {
    const run = () => {
      update(order.id, { status: 'cancelado', cancelReason: 'Cancelado pelo cliente' });
      if (order.creditsUsed > 0) {
        addTransaction({ kind: 'reembolso', amount: order.creditsUsed, description: `Reembolso do pedido #${order.number}`, orderId: order.id });
      }
      push({ title: `Pedido #${order.number} cancelado`, body: 'Seu pedido foi cancelado.', href: `/pedido/${order.id}` });
    };
    if (Platform.OS === 'web') {
      if (window.confirm(`Cancelar o pedido #${order.number}?`)) run();
      return;
    }
    Alert.alert('Cancelar pedido', `Cancelar o pedido #${order.number}?`, [
      { text: 'Voltar', style: 'cancel' },
      { text: 'Cancelar pedido', style: 'destructive', onPress: run },
    ]);
  };

  const repeat = () => {
    const items = order.items.flatMap((i) => {
      const product = findProduct(i.productId);
      return product ? [{ product, qty: i.qty }] : [];
    });
    if (items.length === 0) {
      toast.show('Os itens deste pedido não estão mais disponíveis');
      return;
    }
    replaceAll(items);
    toast.show('Itens adicionados ao carrinho');
    router.navigate('/carrinho');
  };

  const rate = () => {
    if (stars === 0) return;
    update(order.id, { rating: { stars, comment: comment.trim(), createdAt: new Date().toISOString() } });
    toast.show('Obrigado pela avaliação');
  };

  const eta = new Date(new Date(order.createdAt).getTime() + branchEta(store).max * 60_000).toISOString();

  return (
    <Screen edges={[]}>
      {justPlaced ? (
        <View style={styles.success}>
          <Ionicons name="checkmark-circle-outline" size={32} color={colors.greenDark} />
          <View style={{ flex: 1 }}>
            <Text style={styles.successTitle}>Pedido enviado!</Text>
            <Text style={styles.successText}>{store.name} já recebeu seu pedido.</Text>
          </View>
        </View>
      ) : null}

      <View style={styles.head}>
        <View>
          <Text style={styles.number}>Pedido #{order.number}</Text>
          <Text style={styles.muted}>{formatDateTime(order.createdAt)}</Text>
        </View>
        <StatusPill order={order} />
      </View>

      {order.status === 'cancelado' ? (
        <Notice kind="error">Pedido cancelado{order.cancelReason ? `: ${order.cancelReason}` : ''}.</Notice>
      ) : (
        <>
          <View style={styles.steps}>
            {STEPS.map((s, i) => (
              <View key={s} style={styles.step}>
                <View style={[styles.bar, i <= current && styles.barDone]} />
                <Text style={[styles.stepLabel, i <= current && styles.stepLabelDone]}>{labels[i]}</Text>
              </View>
            ))}
          </View>
          {active ? (
            <Text style={styles.eta}>
              {order.scheduledFor
                ? `Agendado para ${formatTime(order.scheduledFor)}`
                : `Previsão: até ${formatTime(eta)}`}
            </Text>
          ) : null}
        </>
      )}

      <Card>
        <Label>{order.fulfillment === 'retirada' ? 'Retirada' : 'Entrega'}</Label>
        <Text style={styles.value}>{order.storeName ?? store.name}</Text>
        <Text style={styles.muted}>{order.address}</Text>
        <View style={styles.contactRow}>
          <View style={{ flex: 1 }}>
            <Button variant="ghost" icon="call-outline" title="Ligar" onPress={() => Linking.openURL(`tel:${phoneDigits}`)} />
          </View>
          <View style={{ flex: 1 }}>
            <Button icon="logo-whatsapp" title="WhatsApp" onPress={() => Linking.openURL(`https://wa.me/55${phoneDigits}`)} />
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
              <Text style={styles.muted}>{formatQty({ unit: i.unit }, i.qty)}{i.note ? `  ·  ${i.note}` : ''}</Text>
            </View>
            <Text style={styles.price}>{formatBRL(i.qty * i.unitPrice)}</Text>
          </View>
        ))}
        <View style={styles.sumBlock}>
          <Sum label="Subtotal" value={formatBRL(order.subtotal)} />
          <Sum label="Entrega" value={order.deliveryFee === 0 ? 'Grátis' : formatBRL(order.deliveryFee)} />
          {order.creditsUsed > 0 ? <Sum label="Saldo Poró" value={`− ${formatBRL(order.creditsUsed)}`} /> : null}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.total}>{formatBRL(order.total)}</Text>
          </View>
        </View>
      </Card>

      <Card>
        <Label>Detalhes</Label>
        <Sum label="Pagamento" value={order.paymentLabel ?? PAYMENT_LABEL[order.payment]} />
        {order.changeFor ? <Sum label="Troco para" value={formatBRL(order.changeFor)} /> : null}
        <Sum label="Se faltar item" value={SUBSTITUTION_LABEL[order.substitution]} />
        {order.notes ? <Sum label="Observações" value={order.notes} /> : null}
      </Card>

      {order.status === 'entregue' ? (
        <Card>
          <Label>Sua avaliação</Label>
          {order.rating ? (
            <>
              <StarRating value={order.rating.stars} size={24} />
              {order.rating.comment ? <Text style={[styles.muted, { marginTop: 8 }]}>{order.rating.comment}</Text> : null}
            </>
          ) : (
            <>
              <StarRating value={stars} onChange={setStars} />
              <View style={{ height: 12 }} />
              <Field label="Comentário (opcional)" value={comment} onChangeText={setComment} maxLength={200} />
              <Button title="Enviar avaliação" disabled={stars === 0} onPress={rate} />
            </>
          )}
        </Card>
      ) : null}

      <View style={{ gap: 12 }}>
        {order.status === 'entregue' || order.status === 'cancelado' ? <Button icon="refresh-outline" title="Pedir novamente" onPress={repeat} /> : null}
        {customerCanCancel(order.status) ? <Button variant="danger" title="Cancelar pedido" onPress={cancel} /> : null}
        <Button
          variant="ghost"
          icon="help-circle-outline"
          title="Ajuda com este pedido"
          onPress={() => router.push({ pathname: '/problema', params: { orderId: order.id } })}
        />
      </View>
    </Screen>
  );
}

function Sum({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.sum}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={styles.sumValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  success: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.greenLight, borderColor: colors.greenMid, borderWidth: 1.5, borderRadius: 16, padding: 14, marginBottom: 16 },
  successTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.greenDark },
  successText: { fontFamily: fonts.regular, fontSize: 13, color: colors.greenDark },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  number: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.text },
  muted: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  steps: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  step: { flex: 1 },
  bar: { height: 5, borderRadius: 3, backgroundColor: colors.border, marginBottom: 6 },
  barDone: { backgroundColor: colors.green },
  stepLabel: { fontFamily: fonts.medium, fontSize: 11.5, color: colors.textMuted },
  stepLabelDone: { color: colors.greenDark },
  eta: { fontFamily: fonts.semibold, fontSize: 13.5, color: colors.text, marginBottom: 16 },
  value: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  contactRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  price: { fontFamily: fonts.bold, fontSize: 14, color: colors.greenDark },
  sumBlock: { marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border },
  sum: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 4 },
  sumValue: { fontFamily: fonts.semibold, fontSize: 13.5, color: colors.text, flexShrink: 1, textAlign: 'right' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, paddingTop: 10, borderTopWidth: 2, borderTopColor: colors.greenMid },
  totalLabel: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  total: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.greenDark },
});
