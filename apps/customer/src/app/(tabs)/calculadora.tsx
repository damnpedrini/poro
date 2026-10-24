import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CATEGORIES, MAX_PEOPLE, MIN_PEOPLE, MODES, type Category, type Mode } from '@poro/core';
import { Button, Card, Chip, colors, Field, fonts, Label, RoundButton, Screen } from '@poro/ui';

export default function Calculadora() {
  const [people, setPeople] = useState(6);
  const [budget, setBudget] = useState('200');
  const [mode, setMode] = useState<Mode>('economico');
  const [category, setCategory] = useState<Category>('churrasco');

  const change = (d: number) => setPeople((p) => Math.max(MIN_PEOPLE, Math.min(MAX_PEOPLE, p + d)));

  return (
    <Screen>
      <Text style={styles.title}>Calculadora</Text>
      <Card>
        <Label>Número de pessoas</Label>
        <View style={styles.stepper}>
          <RoundButton a11y="Diminuir pessoas" label="−" onPress={() => change(-1)} />
          <Text style={styles.people}>{people}</Text>
          <RoundButton a11y="Aumentar pessoas" label="+" onPress={() => change(1)} />
        </View>

        <Field
          label="Orçamento máximo (R$)"
          value={budget}
          onChangeText={setBudget}
          keyboardType="decimal-pad"
          selectTextOnFocus
        />

        <Label>Modo</Label>
        <View style={styles.chips}>
          {MODES.map((m) => (
            <Chip key={m.id} label={m.label} active={mode === m.id} onPress={() => setMode(m.id)} />
          ))}
        </View>

        <Label>Tipo de compra</Label>
        <View style={styles.chips}>
          {CATEGORIES.map((c) => (
            <Chip key={c.id} label={c.label} active={category === c.id} onPress={() => setCategory(c.id)} />
          ))}
        </View>

        <Button
          title="Calcular compra"
          onPress={() => router.push({ pathname: '/resultado', params: { people: String(people), budget, mode, category } })}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.green, marginBottom: 16 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  people: { fontFamily: fonts.bold, fontSize: 22, minWidth: 32, textAlign: 'center', color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
});
