import { formatCpf, formatPhone, isValidCpf, onlyDigits } from '@poro/core';
import { Button, Card, colors, Field, fonts, Label, Screen } from '@poro/ui';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { useToast } from '@/components/toast';
import { useAuth } from '@/store/auth';

export default function Perfil() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [cpf, setCpf] = useState(user?.cpf ?? '');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const errors = {
    name: name.trim().length < 2 ? 'Informe seu nome' : '',
    phone: onlyDigits(phone).length < 10 ? 'Informe um telefone válido' : '',
    cpf: cpf && !isValidCpf(cpf) ? 'CPF inválido' : '',
  };
  const show = (k: keyof typeof errors) => (submitted ? errors[k] : '');

  const save = async () => {
    setSubmitted(true);
    setError('');
    if (Object.values(errors).some(Boolean)) return;
    setBusy(true);
    try {
      await updateProfile({ name: name.trim(), phone: phone.trim(), cpf });
      toast.show('Dados salvos');
    } catch {
      setError('Não foi possível salvar. Tente novamente.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen edges={[]}>
      <Card>
        <Label>E-mail</Label>
        <Text style={styles.email}>{user?.email}</Text>
        <Field label="Nome" value={name} onChangeText={setName} error={show('name')} autoComplete="name" textContentType="name" />
        <Field
          label="Telefone"
          value={phone}
          onChangeText={(t) => setPhone(formatPhone(t))}
          error={show('phone')}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
        />
        <Field label="CPF (opcional, para nota fiscal)" value={cpf} onChangeText={(t) => setCpf(formatCpf(t))} error={show('cpf')} keyboardType="number-pad" maxLength={14} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title={busy ? 'Salvando…' : 'Salvar'} disabled={busy} onPress={save} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  email: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text, marginBottom: 16 },
  error: { fontFamily: fonts.regular, fontSize: 13, color: colors.danger, marginBottom: 12 },
});
