import { Button, Card, colors, Field, fonts, Screen } from '@poro/ui';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/store/auth';

export default function Login() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      await signIn(email, password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível entrar');
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={styles.logoRow}>
        <View style={styles.logoIcon}>
          <Ionicons name="basket" size={20} color={colors.white} />
        </View>
        <Text style={styles.logoText}>Poró Admin</Text>
      </View>
      <Text style={styles.sub}>Acesse o painel da sua loja</Text>

      <Card>
        <Field
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          placeholder="voce@loja.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
        />
        <Field
          label="Senha"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••"
          secureTextEntry
          autoComplete="password"
          textContentType="password"
          onSubmitEditing={submit}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title={busy ? 'Entrando…' : 'Entrar'} disabled={busy} onPress={submit} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 40, marginBottom: 6 },
  logoIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.green },
  sub: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted, marginBottom: 24 },
  error: { fontFamily: fonts.regular, fontSize: 13, color: colors.danger, marginBottom: 12 },
});
