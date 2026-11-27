import { Text } from '@/components/ui/text';
import { Color } from '@/constants/styles';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/utils/supabase';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  View,
  useColorScheme
} from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import Imagem from './Imagem';

export default function ListaEmpresasGuardadas() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const colors = {
    background: isDark ? '#121212' : '#f3f4f6',
    text: isDark ? '#f9fafb' : '#1f2937',
    card: isDark ? '#1f2937' : '#ffffff',
    border: isDark ? '#374151' : '#e5e7eb',
  };

  const { user } = useAuth();
  const [contactos, setContactos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const buscarContactos = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('contactosguardados')
        .select(`
          id,
          guardado,
          profiles!contactosguardados_guardado_fkey (
            id,
            name,
            avatar_url
          )
        `)
        .eq('user_id', user?.id);

      if (error) throw error;
      setContactos(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    buscarContactos();
  }, []);

  const renderItem = ({ item }: any) => {
    const perfil = item.profiles;

    return (
      <Animated.View 
        layout={LinearTransition.duration(200)}
        className="mb-3 overflow-hidden rounded-[30px] border flex-row items-center"
        style={{ backgroundColor: colors.card, borderColor: colors.border }}
      >
        {/* Container principal de informações clicáveis */}
        <TouchableOpacity 
          activeOpacity={0.7}
          className="flex-1 flex-row items-center p-4"
        >
          <View style={{ marginRight: 10 }}>
            <Imagem r={70} w={60} y={60} c={Color} />
          </View>

          <View className="ml-4 flex-1">
            <Text className="font-black text-lg" style={{ color: Color }}>
              {perfil?.name || 'Utilizador'}
            </Text>
            <Text className="text-xs opacity-40 font-bold uppercase tracking-tighter" style={{ color: colors.text }}>
              Empresa Guardada
            </Text>
          </View>
        </TouchableOpacity>

        {/* Botão de Eliminar adicionado na extremidade direita */}
        <TouchableOpacity
          activeOpacity={0.6}
          onPress={() => {
            /* Adicione aqui a sua chamada de função para eliminar o item (ex: eliminarEmpresa(item.id)) */
          }}
          className="p-3 mr-4 rounded-full bg-red-50 dark:bg-red-950/30 items-center justify-center"
        >
          <Ionicons name="trash-outline" size={20} color="#ef4444" />
        </TouchableOpacity>
      </Animated.View>
    );
  };

  if (loading) return (
    <View className="mt-10 items-center">
      <ActivityIndicator color="#3b82f6" />
    </View>
  );

  return (
    <FlatList
      data={contactos}
      keyExtractor={(item) => item.id.toString()}
      renderItem={renderItem}
      contentContainerStyle={{ paddingBottom: 40 }}
      ListEmptyComponent={
        <View className="mt-20 items-center">
          <Ionicons name="people-outline" size={48} color={colors.text} style={{ opacity: 0.1 }} />
          <Text className="text-center opacity-40 mt-4 font-bold" style={{ color: colors.text }}>
            A sua lista está vazia.
          </Text>
        </View>
      }
      showsVerticalScrollIndicator={false}
    />
  );
}