import { colors, EmptyState, fonts, Screen } from '@poro/ui';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { LEGAL } from '@/content/legal';

export default function Legal() {
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const content = doc === 'termos' || doc === 'privacidade' ? LEGAL[doc] : null;

  if (!content) {
    return (
      <Screen edges={[]}>
        <EmptyState icon="document-text-outline" title="Documento não encontrado" action={{ label: 'Voltar', onPress: () => router.back() }} />
      </Screen>
    );
  }

  return (
    <Screen edges={[]}>
      <Stack.Screen options={{ title: content.title }} />
      <Text style={styles.updated}>Atualizado em {content.updated}</Text>
      {content.sections.map((s) => (
        <View key={s.heading} style={styles.section}>
          <Text style={styles.heading}>{s.heading}</Text>
          <Text style={styles.body}>{s.body}</Text>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  updated: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted, marginBottom: 16 },
  section: { marginBottom: 18 },
  heading: { fontFamily: fonts.bold, fontSize: 15, color: colors.text, marginBottom: 4 },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.textMuted },
});
