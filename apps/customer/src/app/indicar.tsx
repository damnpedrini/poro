import { Ionicons } from '@expo/vector-icons';
import { REFERRAL_BONUS, formatBRL } from '@poro/core';
import { Button, Card, colors, fonts, Screen } from '@poro/ui';
import { Share, StyleSheet, Text, View } from 'react-native';

import { APP_SHARE_URL } from '@/config';
import { useAuth } from '@/store/auth';

export default function Indicar() {
  const { user } = useAuth();
  const code = `PORO-${(user?.id ?? 'XXXXXX').replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase()}`;

  const share = () =>
    Share.share({
      message: `Peça suas compras pelo Poró e calcule tudo na hora. Use meu código ${code} no cadastro e ganhe ${formatBRL(REFERRAL_BONUS)}: ${APP_SHARE_URL}`,
    }).catch(() => {});

  return (
    <Screen edges={[]}>
      <View style={styles.hero}>
        <Ionicons name="gift-outline" size={40} color={colors.white} />
        <Text style={styles.title}>Indique e ganhe {formatBRL(REFERRAL_BONUS)}</Text>
        <Text style={styles.text}>Seu amigo ganha {formatBRL(REFERRAL_BONUS)} no primeiro pedido e você ganha {formatBRL(REFERRAL_BONUS)} em créditos quando ele concluir a compra.</Text>
      </View>

      <Card style={styles.codeCard}>
        <Text style={styles.codeLabel}>Seu código</Text>
        <Text style={styles.code} selectable>
          {code}
        </Text>
      </Card>

      <Button icon="share-social-outline" title="Compartilhar com amigos" onPress={share} />
      <Text style={styles.small}>Os créditos entram na sua Carteira assim que o pedido do seu amigo for entregue.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.greenDark, borderRadius: 20, padding: 24, alignItems: 'center', gap: 8, marginBottom: 16 },
  title: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.white, textAlign: 'center' },
  text: { fontFamily: fonts.regular, fontSize: 13.5, lineHeight: 20, color: 'rgba(255,255,255,0.85)', textAlign: 'center' },
  codeCard: { alignItems: 'center', gap: 4 },
  codeLabel: { fontFamily: fonts.medium, fontSize: 12.5, color: colors.textMuted },
  code: { fontFamily: fonts.extrabold, fontSize: 28, letterSpacing: 2, color: colors.greenDark },
  small: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted, textAlign: 'center', marginTop: 14 },
});
