import { Image } from 'expo-image';
import { router } from 'expo-router';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';

interface ItemLocal {
  id: number | string;
  title: string;
  description: string;
  price: number | string;
  thumbnail: string;
  category: string;
  estabelecimento?: string;
  distancia?: string;
  is_destaque?: boolean;
}

interface ItemsProps {
  Produtos: ItemLocal[];
  horizontal: boolean;
  caminho: undefined | any;
  onCarregarMais?: () => void;
  carregandoMais?: boolean;
}

export default function Destaques({ Produtos }: { Produtos: ItemLocal [] }) {


    const handleItemPress = (item: ItemLocal) => {
      router.push({
        pathname: '/(logged)/(inicio)/ItensDetalhe',
        params: {
          id: item.id,
          estabelecimento: item.estabelecimento,
        },
      });
    };

  const produtosDestaque = Produtos.filter(item => item.id==7);
  console.log('Produtos em Destaque:', produtosDestaque[0]);
  return (
    <View className="mb-6">
      {produtosDestaque.length > 0 && 
        <Text className="text-sm font-bold text-white">Em Destaque</Text>
      }
      
      <FlatList
        horizontal
        data={produtosDestaque.slice(0, 5)}
        keyExtractor={item => `destaque-${item.id}`}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12 }}
        renderItem={({ item }) => (
          <TouchableOpacity 
            onPress={() => handleItemPress(item)}
            className="bg-primary rounded-xl overflow-hidden flex-row items-center p-2 gap-3" 
            style={{ width: 200, height: 100 }}
          >
            {/* Lado Esquerdo: Imagem com proporção quadrada e cantos arredondados */}
            <View className="bg-gray-50/10 rounded-lg" style={{ width: 70, height: '100%', justifyContent: 'center', alignItems: 'center' }}>
              <Image 
                cachePolicy="memory-disk"
                style={{ width: '100%', height: '100%' }}
                className="rounded-lg"
                contentFit="contain"
                source={{ uri: item.images?.[0] || item.thumbnail }}
              />
            </View>

            {/* Lado Direito: Textos alinhados verticalmente */}
            <View className="flex-1 justify-center gap-1">
              <Text numberOfLines={2} className="text-xs text-white font-semibold leading-4">
                {item.title}
              </Text>
              <Text className="text-xs font-bold text-emerald-400">
                {item.price} Kz
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}