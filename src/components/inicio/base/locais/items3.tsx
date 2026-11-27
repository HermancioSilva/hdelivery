import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';

// Interface que espelha os dados reais dos locais/estabelecimentos vindos do Supabase
interface EstabelecimentoProximo {
  id: string;
  nome: string;
  descricao: string;
  endereco: string;
  categoria: string;
  estabelecimento_logo_url: string | null;
  distancia_metros: number;
  empresa_logo_url: string | null;
}

export default function Items({ Produtos }: { Produtos: EstabelecimentoProximo[] }) {
  
  useEffect(() => {
    console.log("Locais a serem exibidos no feed:", Produtos)
  }, [Produtos])

  // Função auxiliar visual para formatar a distância de forma amigável
  const formatarDistancia = (metros: number) => {
    if (!metros && metros !== 0) return 'Distância indisponível';
    if (metros < 1000) return `${Math.round(metros)}m`;
    return `${(metros / 1000).toFixed(1)} km`;
  };

  return (
    <FlatList
      style={{ flex: 1, paddingHorizontal: 16 }}
      data={Produtos}
      keyExtractor={(ite) => ite.id.toString()}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={
        <View className="py-12 justify-center items-center">
          <Text className="text-xs text-gray-400 text-center">
            Nenhum estabelecimento ou local encontrado nesta região.
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <TouchableOpacity 
          onPress={()=>router.push({pathname:'/(logged)/(inicio)/EmpresaDetalhe',params:{id:item.id, nome:item.nome}})}
          style={{ height: 260, borderRadius: 5 }}
          className="w-full mb-4 bg-white border border-gray-100 shadow-sm overflow-hidden"
        >
          {/* Container da Imagem (Exibe o logo do estabelecimento ou o da empresa mãe) */}
          <View style={{ height: 170 }} className="w-full bg-gray-50/70 justify-center items-center">
            <Image 
              style={{ width: '100%', height: '100%' }}
              className="w-full h-full"
              contentFit="cover"
              source={{ uri: item.estabelecimento_logo_url || item.empresa_logo_url || undefined }}
            />
          </View>
          
          {/* Container das Informações do Local (Nome, Descrição, Distância e Categoria) */}
          <View style={{ paddingVertical: 12, paddingHorizontal: 12 }} className="justify-between flex-1 bg-white">
            <View>
              <Text 
                numberOfLines={1} 
                className="text-sm font-semibold text-gray-800 leading-4 mb-0.5"
              >
                {item.nome}
              </Text>
              <Text 
                numberOfLines={1} 
                className="text-xs text-gray-400"
              >
                {item.descricao || 'Sem descrição disponível'}
              </Text>
            </View>
            
            {/* Indicadores do Local: Ícone com Distância e Tag da Categoria */}
            <View className="flex-row items-center justify-between mt-1">
              <View className="flex-row items-center gap-1">
                <Feather name="map-pin" size={12} color="#10b981" />
                <Text className="text-xs font-bold text-emerald-600">
                  {formatarDistancia(item.distancia_metros)}
                </Text>
              </View>
              
              <Text className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded uppercase font-medium">
                {item.categoria}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      )}
    />
  )
}