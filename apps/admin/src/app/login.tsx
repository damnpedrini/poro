import { AuthError, isValidEmail } from '@poro/core';
import { Button, Card, colors, Field, fonts, Logo, Screen } from '@poro/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { SHOW_DEMO_LOGIN } from '@/config';
import { DEMO_ACCOUNT, DEMO_MANAGER } from '@/data';
import { ADMIN_MAX_WIDTH } from '@/lib/layout';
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
    <Screen maxWidth={ADMIN_MAX_WIDTH}>
      <View style={styles.logoRow}>
        <Logo size={48} />
        <Text style={styles.logoText}>Poró Admin</Text>
      </View>
      <Text style={styles.sub}>Painel de gestão dos pedidos, produtos e filiais</Text>

      <Card>
        <Field
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          error={emailError}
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
          secureTextEntry
          autoComplete="password"
          textContentType="password"
          onSubmitEditing={submit}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title={busy ? 'Entrando…' : 'Entrar'} disabled={busy} onPress={submit} />
      </Card>

      {SHOW_DEMO_LOGIN ? (
        <View style={styles.demo}>
          <Button
            variant="ghost"
            icon="flash-outline"
            title="Entrar como dono da rede"
            disabled={busy}
            onPress={() => attempt(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password)}
          />
          <Text style={styles.demoHint}>
            {DEMO_ACCOUNT.email} / {DEMO_ACCOUNT.password}
          </Text>
          <Button
            variant="ghost"
            icon="flash-outline"
            title="Entrar como gerente de filial"
            disabled={busy}
            onPress={() => attempt(DEMO_MANAGER.email, DEMO_MANAGER.password)}
          />
          <Text style={styles.demoHint}>
            {DEMO_MANAGER.email} / {DEMO_MANAGER.password}
          </Text>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 40, marginBottom: 6 },
  logoText: { fontFamily: fonts.extrabold, fontSize: 28, color: colors.green },
  sub: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted, marginBottom: 24 },
  error: { fontFamily: fonts.regular, fontSize: 13, color: colors.danger, marginBottom: 12 },
  demo: { marginTop: 24, gap: 8 },
  demoHint: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted, textAlign: 'center', marginBottom: 8 },
});
