import { Text } from '@/components/ui/text';
import { Color } from '@/constants/styles';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/utils/supabase';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Linking,
  TouchableOpacity,
  View,
  useColorScheme
} from 'react-native';
import Animated, { FadeInUp, FadeOutDown, LinearTransition } from 'react-native-reanimated';
import Imagem from './Imagem';

export default function ListaContactosGuardados() {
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
  const [selectedId, setSelectedId] = useState<string | null>(null);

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
            avatar_url,
            phone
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

  const toggleExpand = (id: string) => {
    setSelectedId(selectedId === id ? null : id);
  };

  const fazerChamada = async (telefone: string) => {
    if (!telefone) return;
    const url = `tel:${telefone}`;
    const suportado = await Linking.canOpenURL(url);
    if (suportado) {
      await Linking.openURL(url);
    }
  };

  const abrirWhatsApp = async (telefone: string) => {
    if (!telefone) return;
    const num = telefone.replace(/\D/g, '');
    const urlApp = `whatsapp://send?phone=${num}`;
    const urlWeb = `https://wa.me/${num}`;
    
    try {
      const suportado = await Linking.canOpenURL(urlApp);
      if (suportado) {
        await Linking.openURL(urlApp);
      } else {
        await Linking.openURL(urlWeb);
      }
    } catch {
      await Linking.openURL(urlWeb);
    }
  };

  const renderItem = ({ item }: any) => {
    const perfil = item.profiles;
    const isExpanded = selectedId === item.id;

    return (
      <Animated.View 
        layout={LinearTransition.duration(200)}
        className="mb-3 overflow-hidden rounded-[30px] border"
        style={{ backgroundColor: colors.card, borderColor: colors.border }}
      >
        {/* Container principal estruturado em Linha */}
        <View className="flex-row items-center justify-between pr-4">
          
          {/* Lado Esquerdo: Imagem, Nome e Subtítulo (Click expande) */}
          <TouchableOpacity 
            onPress={() => toggleExpand(item.id)}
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
                {perfil?.phone ? 'Contacto Disponível' : 'Sem número registado'}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Lado Direito: Grupo de Ações Alinhadas */}
          <View className="flex-row items-center gap-3">
            {/* Botão de Eliminar bem posicionado e espaçado */}
            <TouchableOpacity
              activeOpacity={0.6}
              onPress={() => {
                /* Espaço para a lógica de remoção */
              }}
              className="p-2.5 rounded-full bg-red-50 dark:bg-red-950/30 items-center justify-center"
            >
              <Ionicons name="trash-outline" size={18} color="#ef4444" />
            </TouchableOpacity>

            {/* Seta indicativa de expansão (Gera o feedback visual ao clicar na área do perfil) */}
            <TouchableOpacity 
              onPress={() => toggleExpand(item.id)}
              activeOpacity={0.7}
              className="p-1"
            >
              <Ionicons 
                name={isExpanded ? "chevron-up" : "chevron-down"} 
                size={20} 
                color={colors.text} 
                style={{ opacity: 0.3 }} 
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Bloco expansível contendo as ações nativas */}
        {isExpanded && perfil?.phone && (
          <Animated.View 
            entering={FadeInUp.duration(200)}
            exiting={FadeOutDown.duration(150)}
            className="flex-row gap-3 px-4 pb-4"
          >
            <TouchableOpacity 
              style={{ gap: 10 }}
              onPress={() => abrirWhatsApp(perfil.phone)}
              className="flex-1 flex-row items-center justify-center p-4 rounded-2xl bg-green-500"
            >
              <FontAwesome name="whatsapp" size={30} color={Color} />
              <Text className="ml-2 font-black text-xs text-white">WhatsApp</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={{ gap: 10 }}
              onPress={() => fazerChamada(perfil.phone)}
              className="flex-1 flex-row items-center justify-center p-4 rounded-2xl bg-blue-500"
            >
              <Ionicons name="call" size={30} color={Color} />
              <Text className="ml-2 font-black text-xs text-white">Ligar</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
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
            A sua lista de contactos está vazia.
          </Text>
        </View>
      }
      showsVerticalScrollIndicator={false}
    />
  );
}