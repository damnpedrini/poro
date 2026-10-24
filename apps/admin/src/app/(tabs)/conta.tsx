import { Button, Card, colors, fonts, Label, Screen } from '@poro/ui';
import { StyleSheet, Text } from 'react-native';

import { ADMIN_MAX_WIDTH } from '@/lib/layout';
import { useAuth } from '@/store/auth';

export default function Conta() {
  const { session, signOut } = useAuth();

  return (
    <Screen maxWidth={ADMIN_MAX_WIDTH}>
      <Text style={styles.title}>Conta</Text>
      <Card>
        <Label>Loja</Label>
        <Text style={styles.value}>{session?.storeName}</Text>
        <Text style={[styles.muted, { marginBottom: 20 }]}>{session?.email}</Text>
        <Button variant="danger" title="Sair" onPress={signOut} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.text, marginBottom: 16 },
  value: { fontFamily: fonts.semibold, fontSize: 16, color: colors.text },
  muted: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
});
