import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/utils/supabase';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { verificaAutorizacao } from '@/constants/funcoes';

const Layout = () => {

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(admin)" />
      </Stack>
    </SafeAreaView>
  );
};

export default Layout;