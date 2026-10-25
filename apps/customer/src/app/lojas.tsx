import { Ionicons } from '@expo/vector-icons';
import { BRANCHES, formatBRL } from '@poro/core';
import { Card, colors, fonts, Notice, Screen, type IconName } from '@poro/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/toast';
import { branchMeta } from '@/lib/branch-meta';
import { goBack } from '@/lib/nav';
import { useAddresses, useSelectedBranch } from '@/store/data';

export default function Lojas() {
  const { branch: selected, setBranchId } = useSelectedBranch();
  const { defaultAddress } = useAddresses();
  const toast = useToast();
  const neighborhood = defaultAddress?.neighborhood;

  const items = BRANCHES.map((b) => ({ branch: b, meta: branchMeta(b, neighborhood) })).sort(
    (a, b) => Number(b.meta.serves) - Number(a.meta.serves) || Number(b.meta.open) - Number(a.meta.open),
  );

  return (
    <Screen edges={[]}>
      {neighborhood ? (
        <Notice>Mostrando taxas e prazos para o bairro {neighborhood}. Filiais que não entregam aí ficam disponíveis para retirada.</Notice>
      ) : (
        <Notice kind="warning">Cadastre um endereço para ver as filiais que entregam no seu bairro.</Notice>
      )}

      {items.map(({ branch, meta }) => {
        const active = branch.id === selected.id;
        return (
          <Pressable
            key={branch.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => {
              setBranchId(branch.id);
              toast.show(branch.name);
              goBack('/');
            }}>
            <Card style={[styles.card, active && styles.active, !meta.serves && { opacity: 0.75 }]}>
              <View style={styles.icon}>
                <Ionicons name={branch.icon as IconName} size={24} color={colors.greenDark} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.titleRow}>
                  <Text style={styles.name}>{branch.name}</Text>
                  <Text style={[styles.status, { color: meta.open ? colors.greenDark : colors.danger }]}>{meta.statusText}</Text>
                </View>
                <Text style={styles.desc}>{branch.address}</Text>
                <Text style={[styles.meta, !meta.serves && { color: colors.danger }]}>
                  {meta.etaText}  ·  {meta.feeText}  ·  Mín. {formatBRL(branch.minOrder)}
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
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  status: { fontFamily: fonts.semibold, fontSize: 12 },
  desc: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
  meta: { fontFamily: fonts.medium, fontSize: 12, color: colors.greenDark, marginTop: 4 },
});
