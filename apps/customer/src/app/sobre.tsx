import { Button, Card, colors, fonts, ListRow, Logo, Screen } from '@poro/ui';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Linking, Share, StyleSheet, Text, View } from 'react-native';

import { APP_SHARE_URL, STORE_REVIEW_URL } from '@/config';

export default function Sobre() {
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen edges={[]}>
      <View style={styles.hero}>
        <Logo size={72} />
        <Text style={styles.name}>Poró</Text>
        <Text style={styles.version}>Versão {version}</Text>
      </View>

      <Card style={styles.group}>
        <ListRow first icon="document-text-outline" title="Termos de uso" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'termos' } })} />
        <ListRow icon="shield-checkmark-outline" title="Política de privacidade" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'privacidade' } })} />
        {STORE_REVIEW_URL ? <ListRow icon="star-outline" title="Avaliar o aplicativo" onPress={() => Linking.openURL(STORE_REVIEW_URL)} /> : null}
      </Card>

      <Button
        variant="ghost"
        icon="share-social-outline"
        title="Compartilhar o Poró"
        onPress={() => Share.share({ message: `Conheça o Poró: ${APP_SHARE_URL}` }).catch(() => {})}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 6, marginVertical: 20 },
  name: { fontFamily: fonts.extrabold, fontSize: 26, color: colors.greenDark, marginTop: 6 },
  version: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  group: { paddingVertical: 2, paddingHorizontal: 14, marginBottom: 16 },
});
