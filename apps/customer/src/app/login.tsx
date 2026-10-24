import { AuthError, isValidEmail } from '@poro/core';
import { Button, Card, colors, Field, fonts, Logo, Screen, TextLink } from '@poro/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { SHOW_DEMO_LOGIN } from '@/config';
import { DEMO_ACCOUNT } from '@/data';
import { useAuth } from '@/store/auth';

export default function Login() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const emailError = submitted && !isValidEmail(email) ? 'Informe um e-mail válido' : '';
  const passwordError = submitted && !password ? 'Informe sua senha' : '';

  const attempt = async (e: string, p: string) => {
    setBusy(true);
    setError('');
    try {
      await signIn(e, p);
    } catch (err) {
      setError(err instanceof AuthError ? err.message : 'Não foi possível entrar. Tente novamente.');
      setBusy(false);
    }
  };

  const submit = () => {
    setSubmitted(true);
    if (!isValidEmail(email) || !password) return;
    attempt(email, password);
  };

  return (
    <Screen>
      <View style={styles.logoRow}>
        <Logo size={48} />
        <Text style={styles.logoText}>Poró</Text>
      </View>
      <Text style={styles.sub}>Entre para montar sua compra e receber em casa</Text>

      <Card>
        <Field
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          error={emailError}
          placeholder="voce@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
        />
        <Field
          label="Senha"
          value={password}
          onChangeText={setPassword}
          error={passwordError}
          placeholder="Sua senha"
          secureTextEntry
          autoComplete="password"
          textContentType="password"
          onSubmitEditing={submit}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title={busy ? 'Entrando…' : 'Entrar'} disabled={busy} onPress={submit} />
      </Card>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Ainda não tem conta?</Text>
        <TextLink title="Criar conta" onPress={() => router.push('/cadastro')} />
      </View>

      {SHOW_DEMO_LOGIN && (
        <View style={styles.demo}>
          <Button
            variant="ghost"
            icon="flash-outline"
            title="Entrar com conta demo"
            disabled={busy}
            onPress={() => attempt(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password)}
          />
          <Text style={styles.demoHint}>
            {DEMO_ACCOUNT.email} / {DEMO_ACCOUNT.password}
          </Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 40, marginBottom: 6 },
  logoText: { fontFamily: fonts.extrabold, fontSize: 28, color: colors.green },
  sub: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted, marginBottom: 24 },
  error: { fontFamily: fonts.regular, fontSize: 13, color: colors.danger, marginBottom: 12 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 4 },
  footerText: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  demo: { marginTop: 24, gap: 8 },
  demoHint: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted, textAlign: 'center' },
});
