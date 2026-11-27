import { Ionicons } from '@expo/vector-icons';
import {
  calculate,
  CATEGORIES,
  formatBRL,
  lineTotal,
  MAX_PEOPLE,
  MIN_PEOPLE,
  MODES,
  parseBRL,
  type Category,
  type Mode,
} from '@poro/core';
import { Button, Card, colors, Field, fonts, Notice, radius, Screen, SectionTitle, type IconName } from '@poro/ui';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const CATEGORY_ICONS: Record<Category, IconName> = {
  churrasco: 'flame-outline',
  casa: 'home-outline',
  padaria: 'cafe-outline',
  bebidas: 'beer-outline',
};

const MODE_HINTS: Record<Mode, string> = {
  economico: 'Marcas e cortes simples',
  normal: 'Qualidade padrão',
  premium: 'Cortes e marcas top',
};

export default function Calculadora() {
  const [people, setPeople] = useState(6);
  const [budget, setBudget] = useState('200');
  const [mode, setMode] = useState<Mode>('economico');
  const [categories, setCategories] = useState<Category[]>(['churrasco']);

  const change = (d: number) => setPeople((p) => Math.max(MIN_PEOPLE, Math.min(MAX_PEOPLE, p + d)));

  // Mantém ao menos uma categoria selecionada.
  const toggleCategory = (id: Category) =>
    setCategories((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((c) => c !== id) : prev) : [...prev, id],
    );

  const budgetValue = parseBRL(budget);
  const budgetError = budgetValue === null || budgetValue <= 0 ? 'Informe um orçamento válido' : '';

  const limit = budgetError ? null : budgetValue;
  const items = useMemo(() => calculate(categories, mode, people, limit), [categories, mode, people, limit]);
  const wanted = useMemo(() => calculate(categories, mode, people), [categories, mode, people]);
  const total = (list: typeof items) => list.reduce((sum, i) => sum + lineTotal(i.product, i.qty), 0);
  const estimate = total(items);
  const overBudget = limit !== null && estimate > limit;
  const adjusted = limit !== null && !overBudget && total(wanted) > limit;

  return (
    <Screen edges={[]}>
      <View style={styles.hero}>
        <Ionicons name="calculator-outline" size={28} color={colors.white} />
        <Text style={styles.heroTitle}>Monte sua compra</Text>
        <Text style={styles.heroText}>Escolha as pessoas, o que vai rolar e a qualidade dos produtos. A gente calcula as quantidades.</Text>
      </View>

      <SectionTitle>Quantas pessoas?</SectionTitle>
      <Card style={styles.peopleCard}>
        <View style={styles.peopleIcon}>
          <Ionicons name="people-outline" size={22} color={colors.greenDark} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.peopleValue}>
            {people} pessoa{people > 1 ? 's' : ''}
          </Text>
          <Text style={styles.muted}>
            De {MIN_PEOPLE} a {MAX_PEOPLE}
          </Text>
        </View>
        <StepButton icon="remove" a11y="Diminuir pessoas" disabled={people <= MIN_PEOPLE} onPress={() => change(-1)} />
        <StepButton icon="add" a11y="Aumentar pessoas" disabled={people >= MAX_PEOPLE} onPress={() => change(1)} />
      </Card>

      <SectionTitle>O que vai ter?</SectionTitle>
      <View style={styles.grid}>
        {CATEGORIES.map((c) => {
          const active = categories.includes(c.id);
          return (
            <Pressable
              key={c.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: active }}
              accessibilityLabel={c.label}
              onPress={() => toggleCategory(c.id)}
              style={({ pressed }) => [styles.tile, active && styles.tileActive, pressed && { opacity: 0.85 }]}>
              <View style={[styles.tileIcon, active && { backgroundColor: colors.white }]}>
                <Ionicons name={CATEGORY_ICONS[c.id]} size={22} color={colors.greenDark} />
              </View>
              <Text style={[styles.tileLabel, active && { color: colors.greenDark }]}>{c.label}</Text>
              {active ? <Ionicons name="checkmark-circle" size={18} color={colors.green} style={styles.tileCheck} /> : null}
            </Pressable>
          );
        })}
      </View>

      <SectionTitle>Qualidade dos produtos</SectionTitle>
      <View style={styles.modes}>
        {MODES.map((m) => {
          const active = mode === m.id;
          return (
            <Pressable
              key={m.id}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={m.label}
              onPress={() => setMode(m.id)}
              style={[styles.mode, active && styles.modeActive]}>
              <Text style={[styles.modeTitle, active && { color: colors.greenDark }]}>{m.label}</Text>
              <Text style={styles.modeHint}>{MODE_HINTS[m.id]}</Text>
            </Pressable>
          );
        })}
      </View>

      <Field
        label="Orçamento máximo (R$)"
        value={budget}
        onChangeText={setBudget}
        keyboardType="decimal-pad"
        selectTextOnFocus
        error={budgetError}
      />

      <Card>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Itens sugeridos</Text>
          <Text style={styles.summaryValue}>{items.length}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Estimativa</Text>
          <Text style={[styles.totalValue, overBudget && { color: colors.danger }]}>{formatBRL(estimate)}</Text>
        </View>
      </Card>

      {overBudget ? (
        <Notice kind="warning">Mesmo com os produtos mais simples, a lista passa do orçamento. Aumente o valor ou reduza o número de pessoas.</Notice>
      ) : adjusted ? (
        <Notice kind="info">Alguns produtos foram trocados por uma qualidade mais simples para caber no orçamento.</Notice>
      ) : null}

      <Button
        title="Ver lista sugerida"
        icon="arrow-forward"
        disabled={!!budgetError}
        onPress={() =>
          router.push({
            pathname: '/resultado',
            params: { people: String(people), budget, mode, category: categories.join(',') },
          })
        }
      />
    </Screen>
  );
}

function StepButton({ icon, a11y, disabled, onPress }: { icon: IconName; a11y: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.step, (pressed || disabled) && { opacity: disabled ? 0.4 : 0.7 }]}>
      <Ionicons name={icon} size={20} color={colors.greenDark} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: '#0B3A21', borderRadius: radius.lg, padding: 18, gap: 4, marginBottom: 12 },
  heroTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.white, marginTop: 6 },
  heroText: { fontFamily: fonts.regular, fontSize: 13, color: 'rgba(255,255,255,0.85)' },
  muted: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
  peopleCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 12 },
  peopleIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.greenLight, alignItems: 'center', justifyContent: 'center' },
  peopleValue: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
  step: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.greenLight,
    borderColor: colors.greenMid,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  tileActive: { borderColor: colors.green, backgroundColor: colors.greenLight },
  tileIcon: { width: 38, height: 38, borderRadius: 11, backgroundColor: colors.greenLight, alignItems: 'center', justifyContent: 'center' },
  tileLabel: { flex: 1, fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  tileCheck: { marginLeft: -4 },
  modes: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  mode: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  modeActive: { borderColor: colors.green, backgroundColor: colors.greenLight },
  modeTitle: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  modeHint: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.textMuted, textAlign: 'center' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  summaryLabel: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  summaryValue: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, paddingTop: 10, borderTopWidth: 2, borderTopColor: colors.greenMid },
  totalLabel: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  totalValue: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.greenDark },
});
