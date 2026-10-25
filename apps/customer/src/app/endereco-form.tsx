import {
  EMPTY_ADDRESS,
  formatCep,
  isValidCep,
  lookupCep,
  validateAddress,
  type AddressInput,
} from '@poro/core';
import { Button, Card, Chip, colors, Field, fonts, Label, Notice, Screen } from '@poro/ui';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { goBack } from '@/lib/nav';
import { useAddresses } from '@/store/data';

const LABELS = ['Casa', 'Trabalho'];

export default function EnderecoForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { addresses, add, update } = useAddresses();
  const editing = addresses.find((a) => a.id === id);

  const [form, setForm] = useState<AddressInput>(() => {
    if (editing) {
      const { id: _id, isDefault: _d, ...rest } = editing;
      return rest;
    }
    return { ...EMPTY_ADDRESS, label: 'Casa' };
  });
  const [submitted, setSubmitted] = useState(false);
  const [looking, setLooking] = useState(false);
  const [cepNotFound, setCepNotFound] = useState(false);

  const set = <K extends keyof AddressInput>(key: K, value: AddressInput[K]) => setForm((f) => ({ ...f, [key]: value }));
  const errors = validateAddress(form);
  const show = (k: keyof AddressInput) => (submitted ? (errors[k] ?? '') : '');

  const onCep = async (raw: string) => {
    const cep = formatCep(raw);
    set('cep', cep);
    setCepNotFound(false);
    if (!isValidCep(cep)) return;
    setLooking(true);
    const found = await lookupCep(cep);
    setLooking(false);
    if (found) setForm((f) => ({ ...f, cep, ...found }));
    else setCepNotFound(true);
  };

  const save = () => {
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;
    const clean: AddressInput = { ...form, label: form.label.trim(), state: form.state.trim().toUpperCase() };
    if (editing) update(editing.id, clean);
    else add(clean);
    goBack('/enderecos');
  };

  return (
    <Screen edges={[]}>
      <Card>
        <Label>Tipo</Label>
        <View style={styles.chips}>
          {LABELS.map((l) => (
            <Chip key={l} label={l} active={form.label === l} onPress={() => set('label', l)} />
          ))}
          <Chip label="Outro" active={!LABELS.includes(form.label)} onPress={() => set('label', '')} />
        </View>
        {!LABELS.includes(form.label) ? (
          <Field label="Nome do endereço" value={form.label} onChangeText={(t) => set('label', t)} error={show('label')} maxLength={24} />
        ) : null}

        <Field
          label="CEP"
          value={form.cep}
          onChangeText={onCep}
          error={show('cep')}
          keyboardType="number-pad"
          autoComplete="postal-code"
          maxLength={9}
        />
        {looking ? <Text style={styles.hint}>Buscando CEP…</Text> : null}
        {cepNotFound ? <Notice kind="warning">CEP não encontrado. Preencha o endereço manualmente.</Notice> : null}

        <Field label="Rua" value={form.street} onChangeText={(t) => set('street', t)} error={show('street')} autoComplete="street-address" />
        <View style={styles.pair}>
          <View style={{ flex: 1 }}>
            <Field label="Número" value={form.number} onChangeText={(t) => set('number', t)} error={show('number')} />
          </View>
          <View style={{ flex: 2 }}>
            <Field label="Complemento" value={form.complement} onChangeText={(t) => set('complement', t)} />
          </View>
        </View>
        <Field label="Bairro" value={form.neighborhood} onChangeText={(t) => set('neighborhood', t)} error={show('neighborhood')} />
        <View style={styles.pair}>
          <View style={{ flex: 3 }}>
            <Field label="Cidade" value={form.city} onChangeText={(t) => set('city', t)} error={show('city')} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="UF" value={form.state} onChangeText={(t) => set('state', t.slice(0, 2))} error={show('state')} autoCapitalize="characters" maxLength={2} />
          </View>
        </View>

        <Button title="Salvar endereço" onPress={save} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  pair: { flexDirection: 'row', gap: 12 },
  hint: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted, marginTop: -8, marginBottom: 12 },
});
