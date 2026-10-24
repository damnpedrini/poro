import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatBRL, formatPhone } from '@poro/core';
import { Button, Card, colors, Field, fonts, Label, radius, Screen, type IconName } from '@poro/ui';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/store/auth';
import { useCart } from '@/store/cart';

type Pay = 'pix' | 'cartao';

export default function Finalizacao() {
  const { lines, count, total, clear } = useCart();
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [pay, setPay] = useState<Pay>('pix');
  const [submitted, setSubmitted] = useState(false);

  if (lines.length === 0 && !submitted) return <Redirect href="/carrinho" />;

  const errors = {
    name: name.trim().length < 2 ? 'Informe seu nome' : '',
    phone: phone.replace(/\D/g, '').length < 10 ? 'Informe um telefone válido' : '',
    address: address.trim().length < 5 ? 'Informe o endereço de entrega' : '',
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const submit = () => {
    setSubmitted(true);
    if (hasErrors) return;
    router.replace({
      pathname: '/confirmacao',
      params: { name: name.trim(), address: address.trim(), pay, items: String(count), total: String(total) },
    });
    clear();
  };

  return (
    <Screen edges={[]}>
      <Card>
        <Field label="Nome" value={name} onChangeText={setName} placeholder="Seu nome completo" autoComplete="name" textContentType="name" />
        {submitted && errors.name ? <Text style={styles.error}>{errors.name}</Text> : null}

        <Field
          label="Telefone"
          value={phone}
          onChangeText={(t) => setPhone(formatPhone(t))}
          placeholder="(41) 99999-9999"
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
        />
        {submitted && errors.phone ? <Text style={styles.error}>{errors.phone}</Text> : null}

        <Field
          label="Endereço"
          value={address}
          onChangeText={setAddress}
          placeholder="Rua, número, bairro"
          autoComplete="street-address"
          textContentType="fullStreetAddress"
        />
        {submitted && errors.address ? <Text style={styles.error}>{errors.address}</Text> : null}

        <Label>Forma de pagamento</Label>
        <View style={styles.payRow}>
          <PayOption icon="qr-code-outline" label="PIX" active={pay === 'pix'} onPress={() => setPay('pix')} />
          <PayOption icon="card-outline" label="Cartão" active={pay === 'cartao'} onPress={() => setPay('cartao')} />
        </View>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatBRL(total)}</Text>
        </View>

        <Button title="Enviar pedido" onPress={submit} />
      </Card>
    </Screen>
  );
}

function PayOption({ icon, label, active, onPress }: { icon: IconName; label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.pay, active && styles.payActive]}>
      <Ionicons name={icon} size={20} color={active ? colors.greenDark : colors.textMuted} />
      <Text style={[styles.payText, active && { color: colors.greenDark }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pay: { flex: 1, padding: 12, borderRadius: radius.sm, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  payActive: { borderColor: colors.green, backgroundColor: colors.greenLight },
  payText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.textMuted },
  error: { fontFamily: fonts.regular, fontSize: 12, color: colors.danger, marginTop: -10, marginBottom: 14 },
  payRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  totalLabel: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
  totalValue: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.greenDark },
});
