import { Ionicons } from '@expo/vector-icons';
import { Button, Card, colors, fonts, ListRow, Screen, SectionTitle } from '@poro/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { SUPPORT_EMAIL, SUPPORT_WHATSAPP } from '@/config';
import { FAQ } from '@/content/faq';

export default function Ajuda() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <Screen edges={[]}>
      <SectionTitle>Fale com a gente</SectionTitle>
      <Card style={styles.group}>
        <ListRow
          first
          icon="logo-whatsapp"
          title="WhatsApp"
          subtitle="Atendimento todos os dias"
          onPress={() => Linking.openURL(`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent('Olá! Preciso de ajuda com o Poró.')}`)}
        />
        <ListRow icon="mail-outline" title="E-mail" subtitle={SUPPORT_EMAIL} onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)} />
        <ListRow icon="alert-circle-outline" title="Reportar um problema" subtitle="Pedido, pagamento ou aplicativo" onPress={() => router.push('/problema')} />
      </Card>

      <SectionTitle>Perguntas frequentes</SectionTitle>
      <Card style={styles.group}>
        {FAQ.map((item, i) => {
          const expanded = open === i;
          return (
            <View key={item.q} style={i > 0 && styles.border}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                onPress={() => setOpen(expanded ? null : i)}
                style={styles.question}>
                <Text style={styles.q}>{item.q}</Text>
                <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
              </Pressable>
              {expanded ? <Text style={styles.a}>{item.a}</Text> : null}
            </View>
          );
        })}
      </Card>

      <Button variant="ghost" icon="document-text-outline" title="Termos de uso e privacidade" onPress={() => router.push('/sobre')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { paddingVertical: 2, paddingHorizontal: 14, marginBottom: 14 },
  border: { borderTopWidth: 1, borderTopColor: colors.border },
  question: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14 },
  q: { flex: 1, fontFamily: fonts.semibold, fontSize: 14.5, color: colors.text },
  a: { fontFamily: fonts.regular, fontSize: 13.5, lineHeight: 20, color: colors.textMuted, paddingBottom: 14 },
});
