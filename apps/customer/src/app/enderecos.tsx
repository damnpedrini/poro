import { Ionicons } from '@expo/vector-icons';
import { formatAddress } from '@poro/core';
import { Button, Card, colors, EmptyState, fonts, Loading, Screen } from '@poro/ui';
import { router } from 'expo-router';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/toast';
import { useAddresses } from '@/store/data';

export default function Enderecos() {
  const { addresses, ready, remove, setDefault } = useAddresses();
  const toast = useToast();

  const confirmRemove = (id: string, label: string) => {
    const run = () => {
      remove(id);
      toast.show('Endereço removido');
    };
    if (Platform.OS === 'web') {
      if (window.confirm(`Remover o endereço "${label}"?`)) run();
      return;
    }
    Alert.alert('Remover endereço', `Remover "${label}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: run },
    ]);
  };

  return (
    <Screen edges={[]}>
      {!ready ? (
        <Loading />
      ) : addresses.length === 0 ? (
        <EmptyState
          icon="location-outline"
          title="Nenhum endereço cadastrado"
          text="Adicione um endereço para receber seus pedidos."
        />
      ) : (
        addresses.map((a) => (
          <Card key={a.id} style={styles.card}>
            <View style={styles.top}>
              <Ionicons name="location-outline" size={20} color={colors.greenDark} />
              <Text style={styles.label}>{a.label}</Text>
              {a.isDefault ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Padrão</Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.text}>{formatAddress(a)}</Text>
            <Text style={styles.cep}>CEP {a.cep}</Text>
            <View style={styles.actions}>
              <Action label="Editar" onPress={() => router.push({ pathname: '/endereco-form', params: { id: a.id } })} />
              {!a.isDefault ? <Action label="Tornar padrão" onPress={() => setDefault(a.id)} /> : null}
              <Action label="Remover" danger onPress={() => confirmRemove(a.id, a.label)} />
            </View>
          </Card>
        ))
      )}
      <Button icon="add-circle-outline" title="Adicionar endereço" onPress={() => router.push('/endereco-form')} />
    </Screen>
  );
}

function Action({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={6}>
      <Text style={[styles.action, danger && { color: colors.danger }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, marginBottom: 12 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  label: { flex: 1, fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  badge: { backgroundColor: colors.greenLight, paddingVertical: 2, paddingHorizontal: 8, borderRadius: 10 },
  badgeText: { fontFamily: fonts.semibold, fontSize: 11.5, color: colors.greenDark },
  text: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.text },
  cep: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 18, marginTop: 12 },
  action: { fontFamily: fonts.semibold, fontSize: 13.5, color: colors.greenDark },
});
