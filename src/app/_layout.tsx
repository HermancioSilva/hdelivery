import NotificacaoLocalizacao from '@/components/inicio/topo/notificacao'; // O componente que gere o token/localização
import SplashView from '@/components/SplashView';
import { SettingsProvider } from '@/Context/SettingsContext';
import '@/global.css';
// import { QueryProvider } from '@/lib/react-query'; // Importação do Provider do React Query
import { NAV_THEME } from '@/lib/theme';
import { AlertProvider } from '@/providers/AlertProvider';
import { AuthProvider, useAuth } from '@/providers/AuthProvider';
import { supabase } from "@/utils/supabase";
import { PortalHost } from '@rn-primitives/portal';
import { Stack, ThemeProvider, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'nativewind';
import { useEffect, useState } from 'react';
import { StatusBar } from 'react-native';

import { Buffer } from 'buffer';
import 'react-native-get-random-values';

// Usa globalThis para compatibilidade perfeita com TypeScript no React Native
(globalThis as unknown as { Buffer: typeof Buffer }).Buffer =
  (globalThis as unknown as { Buffer: typeof Buffer }).Buffer || Buffer;

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    // <QueryProvider>
    <SettingsProvider>
      <AuthProvider>
        <Layout />
      </AuthProvider>
    </SettingsProvider>
    // </QueryProvider>
  );
}

export function Layout() {
  const { colorScheme: nativewindScheme } = useColorScheme();
  const colorScheme = nativewindScheme === 'dark' ? 'dark' : 'light';

  const router = useRouter();
  const { user, setAuth } = useAuth();
  
  const [isLoading, setIsLoading] = useState(true);
  const [isLogged, setIsLogged] = useState<boolean | null>(null);

  useEffect(() => {
    const sincronizarSessaoInicial = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const authUser = session?.user || null;
        setAuth(authUser);
        setIsLogged(!!session);
      } catch (error) {
        console.error(error);
        setIsLogged(false);
      } finally {
        await SplashScreen.hideAsync();
        setIsLoading(false);
      }
    };

    sincronizarSessaoInicial();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      const authUser = session?.user || null;
      setAuth(authUser);
      setIsLogged(!!session);
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isLoading && isLogged !== null) {
      SplashScreen.hideAsync().catch((err) => console.warn(err));
    }
  }, [isLoading, isLogged]);

  useEffect(() => {
    if (isLoading || isLogged === null) return;

    if (isLogged) {
      router.replace('/(logged)');
    } else {
      router.replace('/(nologged)');
    }
  }, [isLoading, isLogged]);
  
  if (isLoading) {
    return <SplashView />;
  }

  return (
    <ThemeProvider value={NAV_THEME[colorScheme]}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />
      
      {/* Componente para gerir o token e permissões em segundo plano */}
      {isLogged && <NotificacaoLocalizacao />}
        <AlertProvider>
          <Stack
            screenOptions={{
              headerShown: false,
            }}
          />
        </AlertProvider>
      <PortalHost />
    </ThemeProvider>
  );
}