import { AuthError, formatPhone } from '@poro/core';
import { Button, Card, colors, Field, fonts, Label, Screen } from '@poro/ui';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { useAuth } from '@/store/auth';
import { useCart } from '@/store/cart';

export default function Conta() {
  const { user, updateProfile, signOut } = useAuth();
  const { clear } = useCart();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (name.trim().length < 2) {
      setMessage({ text: 'Informe seu nome', ok: false });
      return;
    }
    setBusy(true);
    try {
      await updateProfile({ name: name.trim(), phone: phone.trim(), address: address.trim() });
      setMessage({ text: 'Dados salvos', ok: true });
    } catch (err) {
      setMessage({ text: err instanceof AuthError ? err.message : 'Não foi possível salvar', ok: false });
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    clear();
    await signOut();
  };

  return (
    <Screen>
      <Text style={styles.title}>Minha conta</Text>

      <Card>
        <Label>E-mail</Label>
        <Text style={styles.email}>{user?.email}</Text>
        <Field label="Nome" value={name} onChangeText={setName} autoComplete="name" textContentType="name" />
        <Field
          label="Telefone"
          value={phone}
          onChangeText={(t) => setPhone(formatPhone(t))}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
        />
        <Field
          label="Endereço de entrega"
          value={address}
          onChangeText={setAddress}
          placeholder="Rua, número, bairro"
          autoComplete="street-address"
          textContentType="fullStreetAddress"
        />
        {message ? <Text style={[styles.message, { color: message.ok ? colors.greenDark : colors.danger }]}>{message.text}</Text> : null}
        <Button title={busy ? 'Salvando…' : 'Salvar'} disabled={busy} onPress={save} />
      </Card>

      <Button variant="danger" icon="log-out-outline" title="Sair da conta" onPress={logout} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.green, marginBottom: 16 },
  email: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text, marginBottom: 16 },
  message: { fontFamily: fonts.medium, fontSize: 13, marginBottom: 12 },
});
