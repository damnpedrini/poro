import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatBRL, formatQty } from '@poro/core';
import { Button, Card, colors, fonts, ProductIcon, radius, RoundButton, Screen } from '@poro/ui';
import { useCart } from '@/store/cart';

export default function Carrinho() {
  const { lines, total, changeQty, clear } = useCart();

  const confirmClear = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Limpar o carrinho?')) clear();
      return;
    }
    Alert.alert('Limpar carrinho', 'Remover todos os itens?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Limpar', style: 'destructive', onPress: clear },
    ]);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Carrinho</Text>
        {lines.length > 0 && (
          <Pressable accessibilityRole="button" accessibilityLabel="Limpar carrinho" onPress={confirmClear} hitSlop={8}>
            <Ionicons name="trash-outline" size={22} color={colors.danger} />
          </Pressable>
        )}
      </View>

      {lines.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="cart-outline" size={52} color={colors.greenMid} style={{ marginBottom: 12 }} />
          <Text style={styles.emptyTitle}>Carrinho vazio</Text>
          <Text style={styles.emptyText}>Use a calculadora para montar sua compra</Text>
          <View style={{ marginTop: 24 }}>
            <Button title="Ir para calculadora" onPress={() => router.navigate('/calculadora')} />
          </View>
        </View>
      ) : (
        <>
          <Card>
            {lines.map(({ product, qty, total: lineTotal }, idx) => (
              <View key={product.id} style={[styles.row, idx > 0 && styles.rowBorder]}>
                <ProductIcon name={product.icon} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{product.name}</Text>
                  <Text style={styles.price}>{formatBRL(lineTotal)}</Text>
                </View>
                <View style={styles.qtyCtrl}>
                  <RoundButton size={30} a11y={`Diminuir ${product.name}`} label="−" onPress={() => changeQty(product.id, -1)} />
                  <Text style={styles.qty}>{formatQty(product, qty)}</Text>
                  <RoundButton size={30} a11y={`Aumentar ${product.name}`} label="+" onPress={() => changeQty(product.id, 1)} />
                </View>
              </View>
            ))}
          </Card>

          <View style={styles.totalBar}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatBRL(total)}</Text>
          </View>

          <Button title={`Finalizar compra — ${formatBRL(total)}`} onPress={() => router.push('/finalizacao')} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.green },
  empty: { alignItems: 'center', paddingVertical: 48 },
  emptyTitle: { fontFamily: fonts.semibold, fontSize: 16, color: colors.textMuted },
  emptyText: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.textMuted, marginTop: 4, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  name: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  price: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.greenDark },
  qtyCtrl: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  qty: { fontFamily: fonts.bold, fontSize: 13, minWidth: 44, textAlign: 'center', color: colors.text },
  totalBar: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1.5,
    borderRadius: radius.lg,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalLabel: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
  totalValue: { fontFamily: fonts.extrabold, fontSize: 19, color: colors.greenDark },
});
