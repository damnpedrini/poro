import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  calculate,
  CATEGORIES,
  formatBRL,
  formatQty,
  lineTotal,
  MAX_PEOPLE,
  MIN_PEOPLE,
  MODES,
  parseBRL,
  SUGGESTIONS,
  type Category,
  type Mode,
} from '@poro/core';
import { Button, Card, colors, fonts, ProductIcon, radius, Screen } from '@poro/ui';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '@/store/cart';

export default function Resultado() {
  const params = useLocalSearchParams<{ people?: string; budget?: string; mode?: string; category?: string }>();
  const { addMany } = useCart();

  const people = Math.max(MIN_PEOPLE, Math.min(MAX_PEOPLE, parseInt(params.people ?? '', 10) || 6));
  const category: Category = CATEGORIES.find((c) => c.id === params.category)?.id ?? 'churrasco';
  const mode: Mode = MODES.find((m) => m.id === params.mode)?.id ?? 'normal';
  const budget = parseBRL(params.budget ?? '') ?? 200;
  const modeLabel = MODES.find((m) => m.id === mode)!.label;

  const items = useMemo(() => calculate(category, mode, people), [category, mode, people]);
  const total = items.reduce((sum, i) => sum + lineTotal(i.product, i.qty), 0);

  return (
    <Screen edges={[]}>
      <View style={styles.banner}>
        <Text style={styles.bannerText}>
          Para {people} pessoa{people > 1 ? 's' : ''} sugerimos (modo {modeLabel}):
        </Text>
      </View>

      <Card>
        {items.map(({ product, qty }, idx) => (
          <View key={product.id} style={[styles.row, idx > 0 && styles.rowBorder]}>
            <ProductIcon name={product.icon} />
            <View style={{ flex: 1 }}>
              <Text style={styles.qty}>{formatQty(product, qty)}</Text>
              <Text style={styles.name}>{product.name}</Text>
            </View>
            <Text style={styles.price}>{formatBRL(lineTotal(product, qty))}</Text>
          </View>
        ))}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total estimado</Text>
          <Text style={styles.totalValue}>{formatBRL(total)}</Text>
        </View>

        {budget < total && (
          <View style={styles.warn}>
            <Ionicons name="warning-outline" size={18} color="#C0392B" />
            <Text style={styles.warnText}>Total acima do orçamento. Considere o modo Econômico.</Text>
          </View>
        )}

        <Text style={styles.sugLabel}>Sugestões para você</Text>
        <View style={styles.sugs}>
          {SUGGESTIONS[category].map((s) => (
            <View key={s} style={styles.sug}>
              <Text style={styles.sugText}>{s}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Button
        title="Adicionar ao carrinho"
        onPress={() => {
          addMany(items);
          router.dismissTo('/carrinho');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: colors.greenLight, borderColor: colors.greenMid, borderWidth: 1.5, borderRadius: radius.lg, padding: 16, marginBottom: 16 },
  bannerText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.greenDark },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  qty: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  name: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  price: { fontFamily: fonts.bold, fontSize: 14, color: colors.greenDark },
  totalRow: { marginTop: 12, paddingTop: 12, borderTopWidth: 2, borderTopColor: colors.greenMid, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textMuted },
  totalValue: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.greenDark },
  warn: { marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.dangerBg, borderColor: colors.dangerBorder, borderWidth: 1, borderRadius: 8, padding: 10 },
  warnText: { flex: 1, fontFamily: fonts.regular, fontSize: 13, color: '#C0392B' },
  sugLabel: { marginTop: 16, marginBottom: 8, fontFamily: fonts.semibold, fontSize: 12, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  sugs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  sug: { paddingVertical: 5, paddingHorizontal: 12, borderRadius: 20, backgroundColor: colors.greenLight, borderColor: colors.greenMid, borderWidth: 1.5 },
  sugText: { fontFamily: fonts.semibold, fontSize: 12.5, color: colors.greenDark },
});
