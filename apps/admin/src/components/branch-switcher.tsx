import { colors, EmptyState, fonts } from '@poro/ui';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useBranch } from '@/store/branch';
import { useAuth } from '@/store/auth';

/** Seletor de filial: o dono da rede troca; gerente e funcionário veem só a própria filial. */
export function BranchSwitcher({ allowAll = true }: { allowAll?: boolean }) {
  const { branches, scope, setScope, canSwitch, branch } = useBranch();
  const { session } = useAuth();

  if (!canSwitch) {
    return (
      <View style={styles.fixed}>
        <Text style={styles.fixedText}>
          {session?.networkName}  ·  {branch?.name}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.row}>
      {allowAll ? <Option label="Toda a rede" active={scope === 'todas'} onPress={() => setScope('todas')} /> : null}
      {branches.map((b) => (
        <Option key={b.id} label={b.name} active={scope === b.id} onPress={() => setScope(b.id)} />
      ))}
    </ScrollView>
  );
}

function Option({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.option, active && styles.optionActive]}>
      <Text style={[styles.optionText, active && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

/** Estado vazio para telas que só fazem sentido com uma filial selecionada. */
export function NeedsBranch({ what }: { what: string }) {
  return <EmptyState icon="storefront-outline" title="Escolha uma filial" text={`${what} são definidos por filial. Selecione uma acima.`} />;
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, marginBottom: 14 },
  row: { gap: 8, paddingRight: 4 },
  option: { paddingVertical: 7, paddingHorizontal: 14, borderRadius: 20, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.border },
  optionActive: { backgroundColor: colors.greenDark, borderColor: colors.greenDark },
  optionText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.textMuted },
  fixed: { alignSelf: 'flex-start', backgroundColor: colors.greenLight, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, marginBottom: 14 },
  fixedText: { fontFamily: fonts.semibold, fontSize: 12.5, color: colors.greenDark },
});
