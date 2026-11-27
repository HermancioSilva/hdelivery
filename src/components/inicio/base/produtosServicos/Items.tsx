import { Color } from '@/constants/styles';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';
import Destaques from '../destaques/Destaques';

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

// Blurhash leve para placeholder antes do download da imagem
const blurhash = '|rF?hV%2WCj[ayj[a_j[ay~qj[ayj[j[ayfrayfR...';

export default function Items({
  Produtos,
  horizontal,
  caminho,
  onCarregarMais,
  carregandoMais,
}: ItemsProps) {
  const h: boolean = horizontal;

  const handleItemPress = (item: ItemLocal) => {
    router.push({
      pathname: caminho as any,
      params: {
        id: item.id,
        estabelecimento: item.estabelecimento,
      },
    });
  };

  return (
    <FlatList
      horizontal={h}
      key={h ? 'horizontal_list' : 'vertical_list'}
      // Otimizações de Lazy Loading e Desempenho de Memória
      initialNumToRender={h ? 5 : 6}
      maxToRenderPerBatch={h ? 5 : 6}
      windowSize={5}
      removeClippedSubviews={true}
      ListHeaderComponent={
        <View>
          {h ? null : (
            <>
              <Destaques Produtos={Produtos as any} />
            </>
          )}
        </View>
      }
      ListFooterComponent={
        carregandoMais ? (
          <View style={{ paddingVertical: 20, alignItems: 'center' }}>
            <ActivityIndicator size="small" color={Color} />
          </View>
        ) : null
      }
      onEndReached={onCarregarMais}
      onEndReachedThreshold={0.8}
      style={{
        marginBottom: !h ? 70 : undefined,
        paddingHorizontal: !h ? 16 : undefined,
      }}
      numColumns={h ? 1 : 2}
      columnWrapperStyle={
        h ? undefined : { justifyContent: 'space-between', gap: 12 }
      }
      data={Produtos}
      keyExtractor={(ite, index) => `${ite.id}-${index}`}
      showsVerticalScrollIndicator={false}
      showsHorizontalScrollIndicator={false}
      renderItem={({ item }) => (
        <TouchableOpacity
          onPress={() => handleItemPress(item)}
          style={{
            height: 210,
            borderRadius: 5,
            width: h ? 150 : undefined,
            margin: h ? 5 : undefined,
          }}
          className="flex-1 mb-4 bg-white border border-gray-100 shadow-sm overflow-hidden"
        >
          <View
            style={{ height: 110 }}
            className="w-full bg-gray-50/70 justify-center items-center relative"
          >
            <Image
              source={{ uri: item.thumbnail }}
              style={{ width: '100%', height: '100%' }}
              className="w-full h-full"
              contentFit="contain"
              cachePolicy="memory-disk"
              transition={200}
              placeholder={blurhash}
              recyclingKey={String(item.id)}
            />
            {item.distancia && (
              <View className="absolute top-2 right-2 bg-black/70 px-2 py-0.5 rounded-full">
                <Text className="text-[10px] text-white font-medium">
                  {item.distancia}
                </Text>
              </View>
            )}
          </View>

          <View
            style={{ paddingVertical: 10, paddingHorizontal: 8 }}
            className="justify-between flex-1 bg-white"
          >
            <View>
              <Text
                numberOfLines={1}
                className="text-xs font-semibold text-gray-800 leading-4"
              >
                {item.title}
              </Text>

              {item.estabelecimento && (
                <Text
                  numberOfLines={1}
                  className="text-[10px] text-gray-400 mt-0.5"
                >
                  {item.estabelecimento}
                </Text>
              )}
            </View>

            <View className="flex-row items-center justify-between mt-1">
              <Text className="text-sm font-bold text-emerald-600">
                {Number(item.price).toLocaleString('pt-AO', {
                  minimumFractionDigits: 2,
                })}{' '}
                Kz
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      )}
    />
  );
}