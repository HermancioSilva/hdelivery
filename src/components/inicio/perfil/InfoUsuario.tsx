import { ProfileData } from '@/constants/interfaces';
import { Color } from '@/constants/styles';
import { supabase } from '@/utils/supabase';
import Feather from '@expo/vector-icons/Feather';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, View } from 'react-native';
import Imagem from '../outros/Imagem';
import SocialButtons from '../outros/SocialButtons';



interface InfoUsuarioProps {
  userId: string | undefined;
}

export default function InfoUsuario({ userId }: InfoUsuarioProps) {
    if(!userId)return null

  const [perfil, setPerfil] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userId) {
      buscarPerfil();
    }
  }, [userId]);

  async function buscarPerfil() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('nome, numero, email, avatar_url')
        .eq('user_id', userId)
        .single();

      if (error) throw error;
      setPerfil(data);
    } catch (error: any) {
      console.error('Erro ao buscar perfil do utilizador:', error);
      Alert.alert('Erro', 'Não foi possível carregar as informações do utilizador.');
    } {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <View className="py-6 items-center justify-center">
        <ActivityIndicator size="small" color={Color} />
      </View>
    );
  }

  if (!perfil) {
    return (
      <View className="p-4 items-center justify-center border border-dashed border-border rounded-xl bg-muted/20">
        <Text className="text-xs text-muted-foreground font-medium">
          Nenhum dado de utilizador encontrado.
        </Text>
      </View>
    );
  }

  return (
    <View className="w-full p-4 bg-card border border-border rounded-2xl flex-column items-center gap-4">
      {/* Container do Avatar */}
      <View className="w-16 h-16 rounded-full bg-muted border border-border overflow-hidden justify-center items-center">
        {perfil.avatar_url ? (
            <Imagem w={100} y={100} r={100} url={perfil.avatar_url} c={Color}/>
        ) : (
          <Feather name="user" size={24} className="text-muted-foreground" />
        )}
      </View>

      {/* Bloco de Textos / Informações */}
      <View className="flex-1 gap-1">
        <Text className="text-base font-bold text-foreground" numberOfLines={1}>
          {perfil.nome || 'Utilizador sem nome'}
        </Text>

        {perfil.email && (
          <View className="flex-row items-center gap-1.5">
            <Feather name="mail" size={13} className="text-muted-foreground" />
            <Text className="text-xs text-muted-foreground" numberOfLines={1}>
              {perfil.email}
            </Text>
          </View>
        )}

        
      </View>
      {perfil.numero && (
          <ScrollView horizontal >
           <SocialButtons valor={perfil.numero} tipo='telefone' nom={`${perfil?.nome}` } />
           <SocialButtons valor={perfil.numero} tipo='whatsapp' nom={`${perfil?.nome}` } />
          </ScrollView>
        )}
    </View>
  );
}