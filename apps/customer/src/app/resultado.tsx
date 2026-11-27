import { Ionicons } from '@expo/vector-icons';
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
  parseCategories,
  stepFor,
  suggestionsFor,
  type Mode,
  type ResultItem,
} from '@poro/core';
import { Button, Card, colors, EmptyState, fonts, Notice, ProductIcon, RoundButton, Screen, SectionTitle } from '@poro/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/toast';
import { useCart } from '@/store/cart';

export default function Resultado() {
  const params = useLocalSearchParams<{ people?: string; budget?: string; mode?: string; category?: string }>();
  const { addMany } = useCart();
  const toast = useToast();

  const people = Math.max(MIN_PEOPLE, Math.min(MAX_PEOPLE, parseInt(params.people ?? '', 10) || 6));
  const categories = useMemo(() => parseCategories(params.category), [params.category]);
  const mode: Mode = MODES.find((m) => m.id === params.mode)?.id ?? 'normal';
  const budget = parseBRL(params.budget ?? '') ?? 200;
  const modeLabel = MODES.find((m) => m.id === mode)!.label;
  const categoryLabels = CATEGORIES.filter((c) => categories.includes(c.id)).map((c) => c.label);

  const original = useMemo(() => calculate(categories, mode, people, budget), [categories, mode, people, budget]);
  const [items, setItems] = useState<ResultItem[]>(original);
  const edited = items !== original;

  const suggestions = useMemo(() => suggestionsFor(categories, mode, people, items), [categories, mode, people, items]);
  const total = items.reduce((sum, i) => sum + lineTotal(i.product, i.qty), 0);
  const diff = budget - total;

  const changeQty = (id: string, direction: 1 | -1) =>
    setItems((prev) =>
      prev.flatMap((i) => {
        if (i.product.id !== id) return [i];
        const qty = i.qty + direction * stepFor(i.product);
        return qty > 0 ? [{ ...i, qty }] : [];
      }),
    );

  const addSuggestion = (s: ResultItem) => setItems((prev) => [...prev, s]);

  const addToCart = () => {
    addMany(items);
    toast.show(`${items.length} ${items.length === 1 ? 'item adicionado' : 'itens adicionados'} ao carrinho`);
    router.dismissTo('/carrinho');
  };

  return (
    <Screen edges={[]}>
      <Card style={styles.summary}>
        <View style={styles.summaryIcon}>
          <Ionicons name="calculator-outline" size={22} color={colors.greenDark} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.summaryTitle}>
            {people} pessoa{people > 1 ? 's' : ''} · {modeLabel}
          </Text>
          <Text style={styles.muted}>{categoryLabels.join(', ')}</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.link}>Editar</Text>
        </Pressable>
      </Card>

      <SectionTitle action={edited ? { label: 'Restaurar', onPress: () => setItems(original) } : undefined}>Sua lista</SectionTitle>

      {items.length === 0 ? (
        <Card>
          <EmptyState icon="list-outline" title="Lista vazia" text="Adicione itens das sugestões abaixo ou restaure a lista calculada." />
        </Card>
      ) : (
        <Card style={{ paddingVertical: 4 }}>
          {items.map(({ product, qty }, idx) => (
            <View key={product.id} style={[styles.row, idx > 0 && styles.rowBorder]}>
              <ProductIcon name={product.icon} />
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{product.name}</Text>
                <Text style={styles.price}>{formatBRL(lineTotal(product, qty))}</Text>
              </View>
              <View style={styles.qtyCtrl}>
                <RoundButton size={30} a11y={`Diminuir ${product.name}`} label="−" onPress={() => changeQty(product.id, -1)} />
                <Text style={styles.qty}>{formatQty(product, qty)}</Text>
                <RoundButton size={30} a11y={`Aumentar ${product.name}`} label="+" onPress={() => changeQty(product.id, 1)} />
              </View>
            </View>
          ))}
        </Card>
      )}

      <Card>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Orçamento</Text>
          <Text style={styles.summaryValue}>{formatBRL(budget)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>{diff >= 0 ? 'Sobra' : 'Acima do orçamento'}</Text>
          <Text style={[styles.summaryValue, { color: diff >= 0 ? colors.greenDark : colors.danger }]}>{formatBRL(Math.abs(diff))}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total estimado</Text>
          <Text style={[styles.totalValue, diff < 0 && { color: colors.danger }]}>{formatBRL(total)}</Text>
        </View>
      </Card>

      {diff < 0 ? (
        <Notice kind="warning">
          {mode === 'economico'
            ? 'Total acima do orçamento. Diminua as quantidades ou remova alguns itens.'
            : 'Total acima do orçamento. Diminua as quantidades ou volte e escolha a qualidade Econômico.'}
        </Notice>
      ) : null}

      {suggestions.length > 0 ? (
        <>
          <SectionTitle>Combina com sua compra</SectionTitle>
          <Card style={{ paddingVertical: 4 }}>
            {suggestions.map((s, idx) => (
              <View key={s.product.id} style={[styles.row, idx > 0 && styles.rowBorder]}>
                <ProductIcon name={s.product.icon} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{s.product.name}</Text>
                  <Text style={styles.muted}>
                    {formatQty(s.product, s.qty)} · {formatBRL(lineTotal(s.product, s.qty))}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Adicionar ${s.product.name} à lista`}
                  onPress={() => addSuggestion(s)}
                  hitSlop={6}
                  style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.7 }]}>
                  <Ionicons name="add" size={16} color={colors.greenDark} />
                  <Text style={styles.addText}>Adicionar</Text>
                </Pressable>
              </View>
            ))}
          </Card>
        </>
      ) : null}

      <Button title="Adicionar ao carrinho" icon="cart-outline" disabled={items.length === 0} onPress={addToCart} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 12 },
  summaryIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.greenLight, alignItems: 'center', justifyContent: 'center' },
  summaryTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  muted: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
  link: { fontFamily: fonts.semibold, fontSize: 13, color: colors.greenDark },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  name: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  price: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.greenDark },
  qtyCtrl: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  qty: { fontFamily: fonts.bold, fontSize: 13, minWidth: 44, textAlign: 'center', color: colors.text },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.greenMid,
    backgroundColor: colors.greenLight,
  },
  addText: { fontFamily: fonts.semibold, fontSize: 12.5, color: colors.greenDark },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  summaryLabel: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  summaryValue: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, paddingTop: 10, borderTopWidth: 2, borderTopColor: colors.greenMid },
  totalLabel: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  totalValue: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.greenDark },
});
