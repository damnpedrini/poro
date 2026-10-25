import { Button, Card, colors, fonts, Notice, Screen } from '@poro/ui';
import { router } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { simulateNewOrder } from '@/data';
import { SHOW_DEMO_LOGIN } from '@/config';
import { ADMIN_MAX_WIDTH } from '@/lib/layout';
import { useAuth } from '@/store/auth';

export default function Conta() {
  const { session, signOut } = useAuth();

  return (
    <Screen maxWidth={ADMIN_MAX_WIDTH}>
      <Text style={styles.title}>Conta</Text>
      <Card>
        <Text style={styles.label}>LOJA</Text>
        <Text style={styles.value}>{session?.storeName}</Text>
        <Text style={[styles.muted, { marginBottom: 20 }]}>{session?.email}</Text>
        <Button variant="ghost" icon="people-outline" title="Equipe" onPress={() => router.push('/equipe')} />
        <Text style={{ height: 10 }} />
        <Button variant="danger" icon="log-out-outline" title="Sair" onPress={signOut} />
      </Card>

      {SHOW_DEMO_LOGIN ? (
        <>
          <Notice>Demonstração: gera um pedido novo como se viesse do app do cliente e toca o alerta, se estiver ligado.</Notice>
          <Button variant="ghost" icon="flash-outline" title="Simular pedido novo" onPress={() => simulateNewOrder()} />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.text, marginBottom: 16 },
  label: { fontFamily: fonts.semibold, fontSize: 12, color: colors.textMuted, letterSpacing: 0.5, marginBottom: 6 },
  value: { fontFamily: fonts.semibold, fontSize: 16, color: colors.text },
  muted: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
});
