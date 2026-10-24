import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Card, colors, fonts, radius, Screen, type IconName } from '@poro/ui';

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  { icon: 'flash-outline', title: 'Rápido', text: 'Monte sua compra em segundos' },
  { icon: 'bulb-outline', title: 'Inteligente', text: 'Calculamos a quantidade ideal para você' },
  { icon: 'home-outline', title: 'Prático', text: 'Seu mercado entrega tudo em casa' },
  { icon: 'heart-outline', title: 'Confiável', text: 'Produtos de qualidade do seu mercado' },
];

export default function Home() {
  return (
    <Screen>
      <View style={styles.logoRow}>
        <View style={styles.logoIcon}>
          <Ionicons name="basket" size={20} color={colors.white} />
        </View>
        <Text style={styles.logoText}>Poró</Text>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Compras inteligentes sem sair de casa</Text>
        <Text style={styles.heroText}>Calcule sua lista, monte o carrinho e receba em casa</Text>
        <View style={{ gap: 10 }}>
          <Button variant="white" icon="calculator-outline" title="Usar calculadora" onPress={() => router.navigate('/calculadora')} />
          <Button variant="outline" icon="cart-outline" title="Ver carrinho" onPress={() => router.navigate('/carrinho')} />
        </View>
      </View>

      <View style={styles.grid}>
        {FEATURES.map((f) => (
          <Card key={f.title} style={styles.feat}>
            <View style={styles.featIcon}>
              <Ionicons name={f.icon} size={20} color={colors.greenDark} />
            </View>
            <Text style={styles.featTitle}>{f.title}</Text>
            <Text style={styles.featText}>{f.text}</Text>
          </Card>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  logoIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.green },
  hero: { backgroundColor: colors.green, borderRadius: radius.lg, padding: 28, marginBottom: 24 },
  heroTitle: { fontFamily: fonts.extrabold, fontSize: 28, lineHeight: 34, color: colors.white, textAlign: 'center', marginBottom: 8 },
  heroText: { fontFamily: fonts.regular, fontSize: 15, color: 'rgba(255,255,255,0.9)', textAlign: 'center', marginBottom: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  feat: { width: '48%', flexGrow: 1, padding: 16, alignItems: 'center', marginBottom: 0, borderRadius: radius.sm },
  featIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.greenLight, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  featTitle: { fontFamily: fonts.bold, fontSize: 13, color: colors.greenDark, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  featText: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted, textAlign: 'center', lineHeight: 18 },
});
