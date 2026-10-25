import { Ionicons } from '@expo/vector-icons';
import { formatBRL, STORES } from '@poro/core';
import { Card, colors, fonts, Screen, type IconName } from '@poro/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/toast';
import { goBack } from '@/lib/nav';
import { useSelectedStore } from '@/store/data';

export default function Lojas() {
  const { store: selected, setStoreId } = useSelectedStore();
  const toast = useToast();

  return (
    <Screen edges={[]}>
      {STORES.map((s) => {
        const active = s.id === selected.id;
        return (
          <Pressable
            key={s.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => {
              setStoreId(s.id);
              toast.show(`Loja: ${s.name}`);
              goBack('/');
            }}>
            <Card style={[styles.card, active && styles.active]}>
              <View style={styles.icon}>
                <Ionicons name={s.icon as IconName} size={24} color={colors.greenDark} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{s.name}</Text>
                <Text style={styles.desc}>{s.description}</Text>
                <Text style={styles.meta}>
                  {s.etaMin}-{s.etaMax} min  ·  {s.deliveryFee === 0 ? 'Entrega grátis' : formatBRL(s.deliveryFee)}  ·  Mín. {formatBRL(s.minOrder)}
                </Text>
              </View>
              {active ? <Ionicons name="checkmark-circle" size={22} color={colors.green} /> : null}
            </Card>
          </Pressable>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 12 },
  active: { borderColor: colors.green, backgroundColor: colors.greenLight },
  icon: { width: 48, height: 48, borderRadius: 14, backgroundColor: colors.greenLight, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  desc: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
  meta: { fontFamily: fonts.medium, fontSize: 12, color: colors.greenDark, marginTop: 4 },
});
