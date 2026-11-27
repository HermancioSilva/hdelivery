import Imagem from '@/components/inicio/outros/Imagem';
import { Text } from '@/components/ui/text';
import { Color } from '@/constants/styles';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/utils/supabase';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  View,
  useColorScheme
} from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

export default function ListaEmpresas() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const colors = {
    background: isDark ? '#121212' : '#f3f4f6',
    text: isDark ? '#f9fafb' : '#1f2937',
    card: isDark ? '#1f2937' : '#ffffff',
    border: isDark ? '#374151' : '#e5e7eb',
  };

  const { user } = useAuth();
  const [empresas, setEmpresas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // --- BUSCAR AS EMPRESAS DO UTILIZADOR AUTENTICADO ---
  const buscarEmpresas = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('empresa')
        .select(`
          id,
          nome,
          nif,
          endereco,
          descricao,
          logo_url
        `)
        .eq('user_id', user?.id);

      if (error) throw error;
      setEmpresas(data || []);
    } catch (err) {
      console.error(err);
    } finally{
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      buscarEmpresas();
    }
  }, [user?.id]);

  const renderItem = ({ item }: any) => {
    return (
      <Animated.View 
        layout={LinearTransition.duration(200)}
        className="mb-3 overflow-hidden rounded-[30px] border flex-row items-center"
        style={{ backgroundColor: colors.card, borderColor: colors.border }}
      >
        {/* Container principal clicável que redireciona para os detalhes da empresa */}
        <TouchableOpacity 
          onPress={() => {
            router.push({
              pathname: '/(logged)/(empresa)/empresa',
              params: { id: item.id, nome: item.nome }
            });
          }}
          activeOpacity={0.7}
          className="flex-1 flex-row items-center p-4"
        >
          <View style={{ marginRight: 10 }}>
            {/* Mantido o teu componente personalizado de Imagem */}
            <Imagem r={70} w={60} y={60} c={Color} url={item?.logo_url} />
          </View>

          <View className="ml-4 flex-1">
            <Text className="font-black text-lg" style={{ color: Color }}>
              {item.nome || 'Empresa sem nome'}
            </Text>
            
            {item.nif && (
              <Text className="text-xs opacity-50 font-bold uppercase tracking-tighter" style={{ color: colors.text }}>
                NIF: {item.nif}
              </Text>
            )}
            
            {item.endereco && (
              <Text numberOfLines={1} className="text-[11px] opacity-40 mt-0.5 font-medium" style={{ color: colors.text }}>
                {item.endereco}
              </Text>
            )}
          </View>
        </TouchableOpacity>

      </Animated.View>
    );
  };

  if (loading) return (
    <View className="mt-10 items-center">
      <ActivityIndicator color={Color} />
    </View>
  );

  return (
    <FlatList
      data={empresas}
      keyExtractor={(item) => item.id.toString()}
      renderItem={renderItem}
      contentContainerStyle={{ paddingBottom: 40 }}
      ListEmptyComponent={
        <View className="mt-20 items-center">
          <Ionicons name="business-outline" size={48} color={colors.text} style={{ opacity: 0.1 }} />
          <Text className="text-center opacity-40 mt-4 font-bold" style={{ color: colors.text }}>
            Nenhuma empresa registada até ao momento.
          </Text>
        </View>
      }
      showsVerticalScrollIndicator={false}
    />
  );
}