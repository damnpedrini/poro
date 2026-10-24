import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { formatBRL } from '@poro/core';
import { Button, colors, fonts, radius, Screen } from '@poro/ui';

export default function Confirmacao() {
  const p = useLocalSearchParams<{ name?: string; address?: string; pay?: string; items?: string; total?: string }>();
  const items = parseInt(p.items ?? '0', 10) || 0;
  const total = parseFloat(p.total ?? '0') || 0;

  const rows: [string, string][] = [
    ['Nome', p.name ?? ''],
    ['Endereço', p.address ?? ''],
    ['Pagamento', p.pay === 'cartao' ? 'Cartão' : 'PIX'],
    ['Itens', `${items} produto${items > 1 ? 's' : ''}`],
    ['Total', formatBRL(total)],
  ];

  return (
    <Screen edges={[]}>
      <View style={styles.center}>
        <View style={styles.icon}>
          <Ionicons name="checkmark-circle-outline" size={44} color={colors.green} />
        </View>
        <Text style={styles.title}>Pedido enviado!</Text>
        <Text style={styles.sub}>Seu mercado já está preparando tudo.</Text>
        <View style={styles.pill}>
          <Ionicons name="bicycle-outline" size={20} color={colors.white} />
          <Text style={styles.pillText}>Entrega estimada: 45 min</Text>
        </View>

        <View style={styles.details}>
          {rows.map(([k, v], i) => (
            <View key={k} style={[styles.row, i > 0 && styles.rowBorder]}>
              <Text style={styles.key}>{k}</Text>
              <Text style={styles.val}>{v}</Text>
            </View>
          ))}
        </View>

        <View style={{ alignSelf: 'stretch' }}>
          <Button title="Fazer novo pedido" onPress={() => router.replace('/')} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', paddingVertical: 24 },
  icon: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.greenLight, borderWidth: 3, borderColor: colors.greenMid, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  title: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.greenDark, marginBottom: 4 },
  sub: { fontFamily: fonts.regular, fontSize: 15, color: colors.textMuted, marginBottom: 20 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.green, borderRadius: radius.pill, paddingVertical: 10, paddingHorizontal: 24, marginBottom: 20 },
  pillText: { fontFamily: fonts.bold, fontSize: 15, color: colors.white },
  details: { alignSelf: 'stretch', backgroundColor: colors.white, borderColor: colors.border, borderWidth: 1.5, borderRadius: radius.lg, paddingHorizontal: 20, paddingVertical: 8, marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 8 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  key: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  val: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text, flexShrink: 1, textAlign: 'right' },
});
