import { Ionicons } from '@expo/vector-icons';
import { Button, colors, fonts, Logo, radius } from '@poro/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useOnboarding } from '@/store/onboarding';

const SLIDES = [
  {
    icon: 'calculator-outline' as const,
    title: 'Calcule a compra certa',
    text: 'Diga quantas pessoas e o tipo de compra. A gente calcula as quantidades para você.',
  },
  {
    icon: 'storefront-outline' as const,
    title: 'Escolha sua loja',
    text: 'Compare lojas por prazo, taxa de entrega e valor mínimo, e peça de quem preferir.',
  },
  {
    icon: 'bicycle-outline' as const,
    title: 'Receba ou retire',
    text: 'Acompanhe o pedido em tempo real e ganhe cashback a cada compra entregue.',
  },
];

export default function Onboarding() {
  const { finish } = useOnboarding();
  const [step, setStep] = useState(0);
  const slide = SLIDES[step];
  const last = step === SLIDES.length - 1;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.top}>
        <Logo size={40} />
        {!last ? (
          <Text accessibilityRole="button" onPress={finish} style={styles.skip}>
            Pular
          </Text>
        ) : null}
      </View>

      <View style={styles.center}>
        <View style={styles.iconWrap}>
          <Ionicons name={slide.icon} size={64} color={colors.greenDark} />
        </View>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.text}>{slide.text}</Text>
      </View>

      <View style={styles.bottom}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[styles.dot, i === step && styles.dotActive]} />
          ))}
        </View>
        <Button title={last ? 'Começar' : 'Continuar'} onPress={() => (last ? finish() : setStep(step + 1))} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, padding: 24, maxWidth: 520, width: '100%', alignSelf: 'center' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  skip: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textMuted },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  iconWrap: { width: 132, height: 132, borderRadius: 66, backgroundColor: colors.greenLight, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  title: { fontFamily: fonts.extrabold, fontSize: 26, color: colors.text, textAlign: 'center' },
  text: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.textMuted, textAlign: 'center', paddingHorizontal: 12 },
  bottom: { gap: 20 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: radius.sm, backgroundColor: colors.border },
  dotActive: { width: 24, backgroundColor: colors.green },
});
