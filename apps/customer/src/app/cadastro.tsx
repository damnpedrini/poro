import { AuthError, formatPhone, isValidEmail, MIN_PASSWORD_LENGTH } from '@poro/core';
import { Button, Card, colors, Field, fonts, Screen, TextLink } from '@poro/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/store/auth';

export default function Cadastro() {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const errors = {
    name: name.trim().length < 2 ? 'Informe seu nome' : '',
    email: !isValidEmail(email) ? 'Informe um e-mail válido' : '',
    phone: phone.replace(/\D/g, '').length < 10 ? 'Informe um telefone válido' : '',
    password: password.length < MIN_PASSWORD_LENGTH ? `Mínimo de ${MIN_PASSWORD_LENGTH} caracteres` : '',
    confirm: confirm !== password ? 'As senhas não conferem' : '',
  };
  const show = (k: keyof typeof errors) => (submitted ? errors[k] : '');

  const submit = async () => {
    setSubmitted(true);
    if (Object.values(errors).some(Boolean)) return;
    setBusy(true);
    setError('');
    try {
      await signUp({ name, email, phone, password });
    } catch (err) {
      setError(err instanceof AuthError ? err.message : 'Não foi possível criar a conta. Tente novamente.');
      setBusy(false);
    }
  };

  return (
    <Screen edges={[]}>
      <Card>
        <Field label="Nome" value={name} onChangeText={setName} error={show('name')} placeholder="Seu nome completo" autoComplete="name" textContentType="name" />
        <Field
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          error={show('email')}
          placeholder="voce@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
        />
        <Field
          label="Telefone"
          value={phone}
          onChangeText={(t) => setPhone(formatPhone(t))}
          error={show('phone')}
          placeholder="(41) 99999-9999"
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
        />
        <Field
          label="Senha"
          value={password}
          onChangeText={setPassword}
          error={show('password')}
          placeholder={`Mínimo de ${MIN_PASSWORD_LENGTH} caracteres`}
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
        />
        <Field
          label="Confirmar senha"
          value={confirm}
          onChangeText={setConfirm}
          error={show('confirm')}
          placeholder="Repita a senha"
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          onSubmitEditing={submit}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title={busy ? 'Criando conta…' : 'Criar conta'} disabled={busy} onPress={submit} />
      </Card>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Já tem uma conta?</Text>
        <TextLink title="Entrar" onPress={() => (router.canGoBack() ? router.back() : router.replace('/login'))} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { fontFamily: fonts.regular, fontSize: 13, color: colors.danger, marginBottom: 12 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 4 },
  footerText: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
});
