import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/poppins';
import { colors, fonts } from '@poro/ui';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { OfflineBanner } from '@/components/offline-banner';
import { ToastProvider } from '@/components/toast';
import { AuthProvider, useAuth } from '@/store/auth';
import { CartProvider } from '@/store/cart';
import { OnboardingProvider, useOnboarding } from '@/store/onboarding';

SplashScreen.preventAutoHideAsync();

function Routes({ fontsReady }: { fontsReady: boolean }) {
  const { user, loading } = useAuth();
  const onboarding = useOnboarding();
  const ready = fontsReady && !loading && !onboarding.loading;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  const signedOut = onboarding.done && !user;
  const signedIn = !!user;

  return (
    <Stack
      screenOptions={{
        headerTintColor: colors.green,
        headerTitleStyle: { fontFamily: fonts.bold, color: colors.green },
        headerStyle: { backgroundColor: colors.white },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.bg },
      }}>
      <Stack.Protected guard={!onboarding.done && !user}>
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={signedOut}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="cadastro" options={{ title: 'Criar conta' }} />
      </Stack.Protected>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="calculadora" options={{ title: 'Calculadora' }} />
        <Stack.Screen name="resultado" options={{ title: 'Resultado' }} />
        <Stack.Screen name="produto/[id]" options={{ title: 'Produto' }} />
        <Stack.Screen name="finalizacao" options={{ title: 'Finalizar pedido' }} />
        <Stack.Screen name="pedido/[id]" options={{ title: 'Pedido' }} />
        <Stack.Screen name="enderecos" options={{ title: 'Meus endereços' }} />
        <Stack.Screen name="endereco-form" options={{ title: 'Endereço' }} />
        <Stack.Screen name="carteira" options={{ title: 'Carteira' }} />
        <Stack.Screen name="cartao-novo" options={{ title: 'Novo cartão' }} />
        <Stack.Screen name="ajuda" options={{ title: 'Ajuda' }} />
        <Stack.Screen name="problema" options={{ title: 'Reportar problema' }} />
        <Stack.Screen name="notificacoes" options={{ title: 'Notificações' }} />
        <Stack.Screen name="favoritos" options={{ title: 'Favoritos' }} />
        <Stack.Screen name="listas" options={{ title: 'Minhas listas' }} />
        <Stack.Screen name="lojas" options={{ title: 'Escolher loja' }} />
        <Stack.Screen name="perfil" options={{ title: 'Meus dados' }} />
        <Stack.Screen name="seguranca" options={{ title: 'Segurança' }} />
        <Stack.Screen name="indicar" options={{ title: 'Indique e ganhe' }} />
        <Stack.Screen name="sobre" options={{ title: 'Sobre o Poró' }} />
        <Stack.Screen name="legal/[doc]" options={{ title: 'Documento' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });

  return (
    <SafeAreaProvider>
      <OnboardingProvider>
        <AuthProvider>
          <CartProvider>
            <ToastProvider>
              <StatusBar style="dark" />
              <View style={{ flex: 1 }}>
                <OfflineBanner />
                <Routes fontsReady={loaded || !!error} />
              </View>
            </ToastProvider>
          </CartProvider>
        </AuthProvider>
      </OnboardingProvider>
    </SafeAreaProvider>
  );
}
