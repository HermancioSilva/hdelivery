import { Text } from '@/components/ui/text';
import { Color } from '@/constants/styles';
import { supabase } from '@/utils/supabase';
import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, TouchableOpacity, View } from 'react-native';

interface Estabelecimento {
  id: string;
  empresa: string;
  nome: string;
  endereco: string;
  visivel: boolean;
}

export function ListaEstabelecimentos({ empresaId }: { empresaId: string }) {
  const [estabelecimentos, setEstabelecimentos] = useState<Estabelecimento[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const carregarEstabelecimentos = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('estabelecimentos')
        .select('id, empresa, nome, endereco, visivel')
        .eq('empresa', empresaId);

      if (error) throw error;
      if (data) setEstabelecimentos(data as Estabelecimento[]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarEstabelecimentos();
  }, [empresaId]);

  if (loading) return <ActivityIndicator className="py-6" color={Color} />;

  return (
    <View className="gap-2 mt-2">
      {estabelecimentos.length === 0 ? (
        <Text className="text-sm text-muted-foreground text-center py-4">
          Nenhum estabelecimento encontrado.
        </Text>
      ) : (
        estabelecimentos.map((est) => (
          <TouchableOpacity 
            key={est.id} 
            onPress={() => {
              // Navega para a rota passando o ID do estabelecimento e da empresa nos parâmetros
              router.push({
                pathname: '/(logged)/(empresa)/(gerirEstabelecimento)/gerirEstabelecimento',
                params: { id: est.id, empresaId: empresaId, nome: est.nome }
              });
            }}
            className="bg-muted/30 border border-border/60 rounded-xl p-3 flex-row justify-between items-center active:bg-muted/50"
          >
            <View className="flex-1 gap-0.5">
              <View className="flex-row items-center gap-2">
                <Text className="font-semibold text-sm">{est.id} | {est.nome}</Text>
                <View className={`w-2 h-2 rounded-full ${est.visivel ? 'bg-emerald-500' : 'bg-muted-foreground'}`} />
              </View>
              <Text className="text-xs text-muted-foreground line-clamp-1">
                {est.endereco || 'Sem endereço configurado'}
              </Text>
            </View>
            <Feather name="chevron-right" size={16} className="text-muted-foreground pl-2" />
          </TouchableOpacity>
        ))
      )}
    </View>
  );
}