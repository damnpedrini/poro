import { ROLE_LABEL } from '@poro/core';
import { Button, Card, colors, fonts, Notice, Screen } from '@poro/ui';
import { router } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { SHOW_DEMO_LOGIN } from '@/config';
import { simulateNewOrder } from '@/data';
import { ADMIN_MAX_WIDTH } from '@/lib/layout';
import { useAuth } from '@/store/auth';
import { useBranch } from '@/store/branch';

export default function Conta() {
  const { session, signOut } = useAuth();
  const { branch, branches } = useBranch();

  const simulate = () => {
    const target = branch?.id ?? branches[Math.floor(Math.random() * branches.length)]?.id;
    simulateNewOrder(target);
  };

  return (
    <Screen maxWidth={ADMIN_MAX_WIDTH}>
      <Text style={styles.title}>Conta</Text>
      <Card>
        <Text style={styles.label}>REDE</Text>
        <Text style={styles.value}>{session?.networkName}</Text>
        <Text style={[styles.label, { marginTop: 14 }]}>USUÁRIO</Text>
        <Text style={styles.value}>{session?.name}</Text>
        <Text style={styles.muted}>{session?.email}</Text>
        <Text style={[styles.muted, { marginBottom: 20 }]}>
          {session ? ROLE_LABEL[session.role] : ''}
          {session?.branchId ? `  ·  ${branch?.name ?? ''}` : '  ·  todas as filiais'}
        </Text>
        {session?.role === 'dono' ? (
          <>
            <Button variant="ghost" icon="people-outline" title="Equipe" onPress={() => router.push('/equipe')} />
            <Text style={{ height: 10 }} />
          </>
        ) : null}
        <Button variant="danger" icon="log-out-outline" title="Sair" onPress={signOut} />
      </Card>

      {SHOW_DEMO_LOGIN ? (
        <>
          <Notice>
            Demonstração: gera um pedido novo {branch ? `em ${branch.name}` : 'em uma filial'}, como se viesse do app do cliente, e toca o alerta se estiver ligado.
          </Notice>
          <Button variant="ghost" icon="flash-outline" title="Simular pedido novo" onPress={simulate} />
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
