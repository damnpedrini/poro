import { Ionicons } from '@expo/vector-icons';
import {
  BRAND_LABEL,
  branchEta,
  closedReason,
  deliveryFeeFor,
  formatAddress,
  formatBRL,
  formatTime,
  isBranchOpen,
  parseMoney,
  SUBSTITUTION_LABEL,
  type Fulfillment,
  type PaymentMethod,
  type SubstitutionPolicy,
} from '@poro/core';
import { Button, Card, Chip, colors, Field, fonts, Label, Notice, radius, Screen, SectionTitle } from '@poro/ui';
import { Redirect, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { useCart } from '@/store/cart';
import { priceOrder, useAddresses, useCards, usePlaceOrder, useSelectedBranch, useWallet } from '@/store/data';

type Slot = { key: string; label: string; iso: string | null };

function buildSlots(etaMin: number, etaMax: number): Slot[] {
  const slots: Slot[] = [{ key: 'agora', label: `Agora (${etaMin}-${etaMax} min)`, iso: null }];
  const base = new Date(Date.now() + 60 * 60_000);
  base.setMinutes(base.getMinutes() < 30 ? 30 : 60, 0, 0);
  for (let i = 0; i < 3; i++) {
    const d = new Date(base.getTime() + i * 30 * 60_000);
    slots.push({ key: `s${i}`, label: `Hoje ${formatTime(d.toISOString())}`, iso: d.toISOString() });
  }
  return slots;
}

export default function Finalizacao() {
  const { lines, total: subtotal, clear } = useCart();
  const { branch } = useSelectedBranch();
  const { addresses, defaultAddress } = useAddresses();
  const { cards, defaultCard } = useCards();
  const { balance } = useWallet();
  const place = usePlaceOrder();

  const [fulfillment, setFulfillment] = useState<Fulfillment>('entrega');
  const [addressId, setAddressId] = useState<string | null>(null);
  const [choosingAddress, setChoosingAddress] = useState(false);
  const [slotKey, setSlotKey] = useState('agora');
  const [payment, setPayment] = useState<PaymentMethod>('pix');
  const [cardId, setCardId] = useState<string | null>(null);
  const [changeFor, setChangeFor] = useState('');
  const [useCredits, setUseCredits] = useState(false);
  const [substitution, setSubstitution] = useState<SubstitutionPolicy>('substituir');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [placed, setPlaced] = useState(false);

  const eta = branchEta(branch);
  const slots = useMemo(() => buildSlots(eta.min, eta.max), [eta.min, eta.max]);

  if (lines.length === 0 && !placed) return <Redirect href="/carrinho" />;

  const address = addresses.find((a) => a.id === addressId) ?? defaultAddress;
  const card = cards.find((c) => c.id === cardId) ?? defaultCard;
  const slot = slots.find((s) => s.key === slotKey) ?? slots[0];
  const zoneFee = fulfillment === 'entrega' && address ? deliveryFeeFor(branch, address.neighborhood) : null;
  const deliveryFee = fulfillment === 'retirada' ? 0 : (zoneFee ?? 0);
  const { creditsUsed, total } = priceOrder(subtotal, deliveryFee, balance, useCredits);

  const changeValue = changeFor.trim() ? parseMoney(changeFor) : null;
  const errors = {
    address: fulfillment === 'entrega' && !address ? 'Adicione um endereço de entrega' : '',
    area:
      fulfillment === 'entrega' && address && zoneFee === null
        ? `${branch.name} não entrega no bairro ${address.neighborhood}. Escolha outra filial ou retire na loja.`
        : '',
    closed: isBranchOpen(branch) ? '' : `${branch.name}: ${closedReason(branch)}.`,
    change: payment === 'dinheiro' && changeFor.trim() && (changeValue === null || changeValue < total) ? 'O troco deve ser maior ou igual ao total' : '',
    min: subtotal < branch.minOrder ? `Pedido mínimo: ${formatBRL(branch.minOrder)}` : '',
  };
  const hasErrors = Object.values(errors).some(Boolean);
  const blocked = !!errors.min || !!errors.area || !!errors.closed;

  const paymentLabel =
    payment === 'pix'
      ? 'PIX'
      : payment === 'dinheiro'
        ? 'Dinheiro'
        : card
          ? `${BRAND_LABEL[card.brand]} final ${card.last4}`
          : 'Cartão (na entrega)';

  const submit = () => {
    setSubmitted(true);
    if (hasErrors) return;
    const order = place({
      branch,
      lines,
      fulfillment,
      address: fulfillment === 'entrega' ? address : null,
      payment,
      paymentLabel,
      useCredits,
      scheduledFor: slot.iso,
      changeFor: payment === 'dinheiro' ? changeValue : null,
      substitution,
      notes,
      deliveryFee,
    });
    setPlaced(true);
    router.replace({ pathname: '/pedido/[id]', params: { id: order.id, novo: '1' } });
    clear();
  };

  return (
    <Screen edges={[]}>
      <View style={styles.storeRow}>
        <Ionicons name="storefront-outline" size={18} color={colors.greenDark} />
        <Text style={styles.storeName}>{branch.name}</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push('/lojas')} hitSlop={8}>
          <Text style={styles.linkText}>Trocar filial</Text>
        </Pressable>
      </View>

      <Label>Como receber</Label>
      <View style={styles.chips}>
        <Chip label="Entrega" active={fulfillment === 'entrega'} onPress={() => setFulfillment('entrega')} />
        <Chip label="Retirar na loja" active={fulfillment === 'retirada'} onPress={() => setFulfillment('retirada')} />
      </View>

      {fulfillment === 'entrega' ? (
        <>
          <SectionTitle action={addresses.length > 0 ? { label: choosingAddress ? 'Fechar' : 'Trocar', onPress: () => setChoosingAddress((v) => !v) } : undefined}>
            Endereço de entrega
          </SectionTitle>
          {address ? (
            <Card style={styles.addressCard}>
              <Ionicons name="location-outline" size={20} color={colors.greenDark} />
              <View style={{ flex: 1 }}>
                <Text style={styles.addressLabel}>{address.label}</Text>
                <Text style={styles.addressText}>{formatAddress(address)}</Text>
              </View>
            </Card>
          ) : null}
          {choosingAddress
            ? addresses.map((a) => (
                <Pressable
                  key={a.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: a.id === address?.id }}
                  onPress={() => {
                    setAddressId(a.id);
                    setChoosingAddress(false);
                  }}
                  style={[styles.option, a.id === address?.id && styles.optionActive]}>
                  <Text style={styles.optionTitle}>{a.label}</Text>
                  <Text style={styles.optionSub}>{formatAddress(a)}</Text>
                </Pressable>
              ))
            : null}
          {submitted && errors.address ? <Notice kind="error">{errors.address}</Notice> : null}
          <Pressable accessibilityRole="button" onPress={() => router.push('/endereco-form')} style={styles.link}>
            <Ionicons name="add-circle-outline" size={18} color={colors.greenDark} />
            <Text style={styles.linkText}>Adicionar novo endereço</Text>
          </Pressable>
        </>
      ) : (
        <Notice>Retire seu pedido em {branch.name} ({branch.address}) quando estiver pronto. Sem taxa de entrega.</Notice>
      )}

      <SectionTitle>Quando</SectionTitle>
      <View style={styles.chips}>
        {slots.map((s) => (
          <Chip key={s.key} label={s.label} active={slotKey === s.key} onPress={() => setSlotKey(s.key)} />
        ))}
      </View>

      <SectionTitle>Pagamento</SectionTitle>
      <View style={styles.chips}>
        <Chip label="PIX" active={payment === 'pix'} onPress={() => setPayment('pix')} />
        <Chip label="Cartão" active={payment === 'cartao'} onPress={() => setPayment('cartao')} />
        <Chip label="Dinheiro" active={payment === 'dinheiro'} onPress={() => setPayment('dinheiro')} />
      </View>

      {payment === 'cartao' ? (
        <>
          {cards.map((c) => (
            <Pressable
              key={c.id}
              accessibilityRole="radio"
              accessibilityState={{ selected: c.id === card?.id }}
              onPress={() => setCardId(c.id)}
              style={[styles.option, c.id === card?.id && styles.optionActive]}>
              <Text style={styles.optionTitle}>
                {BRAND_LABEL[c.brand]} final {c.last4}
              </Text>
              <Text style={styles.optionSub}>{c.holder}</Text>
            </Pressable>
          ))}
          {cards.length === 0 ? <Notice>Sem cartão salvo: o pagamento será feito na maquininha.</Notice> : null}
          <Pressable accessibilityRole="button" onPress={() => router.push('/cartao-novo')} style={styles.link}>
            <Ionicons name="add-circle-outline" size={18} color={colors.greenDark} />
            <Text style={styles.linkText}>Adicionar cartão</Text>
          </Pressable>
        </>
      ) : null}

      {payment === 'dinheiro' ? (
        <Field
          label="Troco para quanto? (opcional)"
          value={changeFor}
          onChangeText={setChangeFor}
          keyboardType="decimal-pad"
          error={submitted ? errors.change : ''}
        />
      ) : null}

      {balance > 0 ? (
        <Card style={styles.creditsCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.creditsTitle}>Usar saldo Poró</Text>
            <Text style={styles.creditsSub}>Disponível: {formatBRL(balance)}</Text>
          </View>
          <Switch
            accessibilityLabel="Usar saldo Poró"
            value={useCredits}
            onValueChange={setUseCredits}
            trackColor={{ true: colors.green, false: colors.border }}
          />
        </Card>
      ) : null}

      <SectionTitle>Se faltar algum item</SectionTitle>
      <View style={styles.chips}>
        {(Object.keys(SUBSTITUTION_LABEL) as SubstitutionPolicy[]).map((k) => (
          <Chip key={k} label={SUBSTITUTION_LABEL[k]} active={substitution === k} onPress={() => setSubstitution(k)} />
        ))}
      </View>

      <Field label="Observações para a loja (opcional)" value={notes} onChangeText={setNotes} maxLength={200} />

      <Card>
        <SummaryRow label="Subtotal" value={formatBRL(subtotal)} />
        <SummaryRow label="Entrega" value={fulfillment === 'retirada' || deliveryFee === 0 ? 'Grátis' : formatBRL(deliveryFee)} />
        {creditsUsed > 0 ? <SummaryRow label="Saldo Poró" value={`− ${formatBRL(creditsUsed)}`} accent /> : null}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatBRL(total)}</Text>
        </View>
      </Card>

      {errors.closed ? <Notice kind="error">{errors.closed}</Notice> : null}
      {errors.area ? <Notice kind="error">{errors.area}</Notice> : null}
      {errors.min ? <Notice kind="warning">{errors.min}</Notice> : null}

      <Button title="Enviar pedido" disabled={blocked} onPress={submit} />
    </Screen>
  );
}

function SummaryRow({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryValue, accent && { color: colors.greenDark }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  storeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  storeName: { flex: 1, fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  addressCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, marginBottom: 8 },
  addressLabel: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  addressText: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  option: { borderWidth: 2, borderColor: colors.border, borderRadius: radius.sm, padding: 12, marginBottom: 8, backgroundColor: colors.white },
  optionActive: { borderColor: colors.green, backgroundColor: colors.greenLight },
  optionTitle: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  optionSub: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 14 },
  linkText: { fontFamily: fonts.semibold, fontSize: 13.5, color: colors.greenDark },
  creditsCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  creditsTitle: { fontFamily: fonts.semibold, fontSize: 14.5, color: colors.text },
  creditsSub: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  summaryLabel: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  summaryValue: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, paddingTop: 10, borderTopWidth: 2, borderTopColor: colors.greenMid },
  totalLabel: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  totalValue: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.greenDark },
});
