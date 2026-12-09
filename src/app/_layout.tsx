import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { useAppFonts } from '@/lib/fonts';
import { RunStore, setPendingRun } from '@/lib/runner';
import { StoreProvider, useStore } from '@/lib/store';
import { comFundo, DARK, LIGHT, ThemeCtx } from '@/lib/theme';

SplashScreen.preventAutoHideAsync();

function Gate() {
  const { ready, theme, fundo } = useStore();
  const system = useColorScheme();
  const claro = theme === 'auto' ? system === 'light' : theme === 'light';
  const C = useMemo(() => comFundo(claro ? LIGHT : DARK, fundo), [claro, fundo]);
  const [fonts, fontError] = useAppFonts();
  // Se uma fonte não chegar (internet fraca), o app abre mesmo assim com a fonte do sistema, em vez de ficar na tela escura.
  const ok = ready && (fonts || !!fontError);

  useEffect(() => {
    if (!ok) return;
    SplashScreen.hideAsync();
    // Versão web: tira a tela de abertura do index.html.
    if (typeof document !== 'undefined') document.getElementById('splash')?.remove();
    // Se o sistema fechou o app no meio de um treino, ele volta direto para a luta, no ponto certo.
    RunStore.load().then(r => { if (r) { setPendingRun(r); router.push('/treino'); } });
  }, [ok]);

  if (!ok) return null;
  return (
    <ThemeCtx.Provider value={C}>
      <StatusBar style={C.dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.ground } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="plano" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="receber" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="configuracoes" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="privacidade" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="termos" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="treino" options={{ presentation: 'fullScreenModal', gestureEnabled: false, animation: 'fade', contentStyle: { backgroundColor: DARK.ground } }} />
      </Stack>
    </ThemeCtx.Provider>
  );
}

export default function RootLayout() {
  return (
    <StoreProvider>
      <Gate />
    </StoreProvider>
  );
}
