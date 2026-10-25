import { Ionicons } from '@expo/vector-icons';
import { BRAND_LABEL, formatBRL, formatDate, type TransactionKind } from '@poro/core';
import { Button, Card, colors, EmptyState, fonts, ListRow, Notice, Screen, SectionTitle, type IconName } from '@poro/ui';
import { router } from 'expo-router';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/toast';
import { useCards, useWallet } from '@/store/data';

const KIND_ICON: Record<TransactionKind, IconName> = {
  cashback: 'sparkles-outline',
  uso: 'cart-outline',
  reembolso: 'return-down-back-outline',
  indicacao: 'gift-outline',
  credito: 'add-circle-outline',
};

export default function Carteira() {
  const { balance, transactions } = useWallet();
  const { cards, remove, setDefault } = useCards();
  const toast = useToast();

  const confirmRemove = (id: string, name: string) => {
    const run = () => {
      remove(id);
      toast.show('Cartão removido');
    };
    if (Platform.OS === 'web') {
      if (window.confirm(`Remover o cartão ${name}?`)) run();
      return;
    }
    Alert.alert('Remover cartão', name, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: run },
    ]);
  };

  return (
    <Screen edges={[]}>
      <View style={styles.balance}>
        <Text style={styles.balanceLabel}>Saldo Poró</Text>
        <Text style={styles.balanceValue}>{formatBRL(balance)}</Text>
        <Text style={styles.balanceHint}>Use na finalização do pedido. Você ganha 2% de cashback em cada pedido entregue.</Text>
      </View>

      <SectionTitle>Formas de pagamento</SectionTitle>
      <Card style={styles.group}>
        <ListRow first icon="qr-code-outline" title="PIX" subtitle="Disponível em todos os pedidos" right={<Ionicons name="checkmark-circle" size={20} color={colors.green} />} />
        <ListRow icon="cash-outline" title="Dinheiro" subtitle="Pague na entrega" right={<Ionicons name="checkmark-circle" size={20} color={colors.green} />} />
        {cards.map((c) => (
          <ListRow
            key={c.id}
            icon="card-outline"
            title={`${BRAND_LABEL[c.brand]} final ${c.last4}`}
            subtitle={`${c.holder}  ·  vence ${c.expiry}${c.isDefault ? '  ·  Padrão' : ''}`}
            onPress={() => (c.isDefault ? confirmRemove(c.id, `${BRAND_LABEL[c.brand]} final ${c.last4}`) : setDefault(c.id))}
          />
        ))}
      </Card>
      {cards.length > 0 ? <Text style={styles.cardHint}>Toque em um cartão para torná-lo padrão. Toque no cartão padrão para removê-lo.</Text> : null}
      <Button variant="ghost" icon="add-circle-outline" title="Adicionar cartão" onPress={() => router.push('/cartao-novo')} />

      <View style={{ height: 16 }} />
      <SectionTitle>Movimentações</SectionTitle>
      {transactions.length === 0 ? (
        <EmptyState icon="wallet-outline" title="Sem movimentações" text="Seu cashback e seus créditos aparecem aqui." />
      ) : (
        <Card style={styles.group}>
          {transactions.map((t, i) => (
            <ListRow
              key={t.id}
              first={i === 0}
              icon={KIND_ICON[t.kind]}
              title={t.description}
              subtitle={formatDate(t.createdAt)}
              right={<Text style={[styles.amount, t.amount < 0 && { color: colors.text }]}>{t.amount > 0 ? '+ ' : '− '}{formatBRL(Math.abs(t.amount))}</Text>}
            />
          ))}
        </Card>
      )}

      <Notice>Os créditos do Poró são usados apenas em compras e não podem ser sacados.</Notice>
    </Screen>
  );
}

const styles = StyleSheet.create({
  balance: { backgroundColor: colors.greenDark, borderRadius: 20, padding: 22, marginBottom: 12 },
  balanceLabel: { fontFamily: fonts.medium, fontSize: 13, color: 'rgba(255,255,255,0.8)' },
  balanceValue: { fontFamily: fonts.extrabold, fontSize: 34, color: colors.white, marginVertical: 4 },
  balanceHint: { fontFamily: fonts.regular, fontSize: 12.5, color: 'rgba(255,255,255,0.8)', lineHeight: 18 },
  group: { paddingVertical: 2, paddingHorizontal: 14, marginBottom: 12 },
  cardHint: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted, marginBottom: 12 },
  amount: { fontFamily: fonts.bold, fontSize: 14, color: colors.greenDark },
});
