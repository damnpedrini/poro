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
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '@/store/auth';
import { BranchProvider } from '@/store/branch';

SplashScreen.preventAutoHideAsync();

function Routes({ fontsReady }: { fontsReady: boolean }) {
  const { session, loading } = useAuth();
  const ready = fontsReady && !loading;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <BranchProvider>
    <Stack
      screenOptions={{
        headerTintColor: colors.green,
        headerTitleStyle: { fontFamily: fonts.bold, color: colors.green },
        headerStyle: { backgroundColor: colors.white },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.bg },
      }}>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="pedido/[id]" options={{ title: 'Pedido' }} />
        <Stack.Screen name="produto-form" options={{ title: 'Produto' }} />
        <Stack.Screen name="equipe" options={{ title: 'Equipe' }} />
        <Stack.Screen name="avaliacoes" options={{ title: 'Avaliações' }} />
        <Stack.Screen name="relatorios" options={{ title: 'Relatórios' }} />
      </Stack.Protected>
    </Stack>
    </BranchProvider>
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
      <AuthProvider>
        <StatusBar style="dark" />
        <Routes fontsReady={loaded || !!error} />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
