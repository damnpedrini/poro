import { formatBRL } from '@poro/core';
import { Badge, Button, Card, colors, fonts, ListRow, Screen } from '@poro/ui';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/store/auth';
import { useCart } from '@/store/cart';
import { useAddresses, useFavorites, useNotifications, useWallet } from '@/store/data';

export default function Conta() {
  const { user, signOut } = useAuth();
  const { clear } = useCart();
  const { balance } = useWallet();
  const { addresses } = useAddresses();
  const { ids } = useFavorites();
  const { unread } = useNotifications();

  const logout = async () => {
    clear();
    await signOut();
  };

  const initial = (user?.name ?? '?').trim().charAt(0).toUpperCase();

  return (
    <Screen>
      <View style={styles.profile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>
      </View>

      <Card style={styles.group}>
        <ListRow first icon="wallet-outline" title="Carteira" subtitle={`Saldo ${formatBRL(balance)}`} onPress={() => router.push('/carteira')} />
        <ListRow icon="location-outline" title="Meus endereços" subtitle={`${addresses.length} cadastrado${addresses.length === 1 ? '' : 's'}`} onPress={() => router.push('/enderecos')} />
        <ListRow icon="heart-outline" title="Favoritos" subtitle={`${ids.length} produto${ids.length === 1 ? '' : 's'}`} onPress={() => router.push('/favoritos')} />
        <ListRow icon="list-outline" title="Minhas listas" onPress={() => router.push('/listas')} />
        <ListRow
          icon="notifications-outline"
          title="Notificações"
          right={unread > 0 ? <Badge count={unread} /> : undefined}
          onPress={() => router.push('/notificacoes')}
        />
      </Card>

      <Card style={styles.group}>
        <ListRow first icon="person-outline" title="Meus dados" onPress={() => router.push('/perfil')} />
        <ListRow icon="lock-closed-outline" title="Segurança" subtitle="Senha e exclusão de conta" onPress={() => router.push('/seguranca')} />
        <ListRow icon="gift-outline" title="Indique e ganhe" subtitle="R$ 10 para cada amigo" onPress={() => router.push('/indicar')} />
      </Card>

      <Card style={styles.group}>
        <ListRow first icon="help-circle-outline" title="Ajuda" onPress={() => router.push('/ajuda')} />
        <ListRow icon="information-circle-outline" title="Sobre o Poró" onPress={() => router.push('/sobre')} />
      </Card>

      <Button variant="danger" icon="log-out-outline" title="Sair da conta" onPress={logout} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 18 },
  avatar: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.greenDark, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.bold, fontSize: 24, color: colors.white },
  name: { fontFamily: fonts.bold, fontSize: 17, color: colors.text },
  email: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  group: { paddingVertical: 2, paddingHorizontal: 14, marginBottom: 14 },
});
