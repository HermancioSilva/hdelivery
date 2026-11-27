import { View, ActivityIndicator } from 'react-native';
import { Stack } from 'expo-router';
import { Color2 as Color } from '@/constants/styles';
import { useAuth } from '@/providers/AuthProvider';
import { useEffect } from 'react';
import Gerir from '@/components/delivery/empresa/Gerir';
import { Text } from '@/components/ui/text';

const Index = () => {
  const { papelAtivo, loadingContexto } = useAuth();

  const podeGerir =
    papelAtivo?.funcao_slug === 'admin' || papelAtivo?.funcao_slug === 'gerente';

  useEffect(() => {
    if (loadingContexto) return;

    console.log('ID da empresa:', papelAtivo?.empresa || 'Nenhuma empresa associada');
    console.log('Função ativa:', papelAtivo?.funcao_slug ?? null);
  }, [loadingContexto, papelAtivo?.empresa, papelAtivo?.funcao_slug]);

  if (loadingContexto) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={Color} size="large" />
      </View>
    );
  }

  return (
    <View className="flex-1 px-4 pt-4">
      <Stack.Screen
        options={{
          title: 'H Delivery',
          headerShadowVisible: false,
        }}
      />
      {podeGerir ? (
        <Gerir />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted-foreground font-semibold">
            Acesso restrito a administrador ou gerente
          </Text>
        </View>
      )}
    </View>
  );
};

export default Index;