import { Items as Item } from '@/constants/interfaces'
import { Image } from 'expo-image'
import { useEffect } from 'react'
import { FlatList, Text, TouchableOpacity, View } from 'react-native'
import Destaques from '../destaques/Destaques'

export default function Items({ Produtos }: { Produtos: Item[] }) {
  useEffect(() => {
    console.log(Produtos)
  }, [Produtos])

  return (
    <FlatList
      ListHeaderComponent={
        <View>
          <Destaques Produtos={Produtos} />
        </View>
      }
      style={{ flex: 1, marginBottom: 70, paddingHorizontal: 16 }}
      data={Produtos}
      keyExtractor={(ite) => ite.id.toString()}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <TouchableOpacity 
          style={{ height: 260, borderRadius: 5 }}
          className="w-full mb-4 bg-white border border-gray-100 shadow-sm overflow-hidden"
        >
          {/* Container da Imagem em Cima (Largura total do card) */}
          <View style={{ height: 170 }} className="w-full bg-gray-50/70 justify-center items-center">
            <Image 
              style={{ width: '100%', height: '100%' }}
              className="w-full h-full"
              contentFit="contain"
              source={{ uri: item.images?.[0] }}
            />
          </View>
          
          {/* Container das Informações em Baixo (Título e Preço) */}
          <View style={{ paddingVertical: 12, paddingHorizontal: 12 }} className="justify-between flex-1 bg-white">
            <Text 
              numberOfLines={2} 
              className="text-xs font-semibold text-gray-800 leading-4"
            >
              {item.title}
            </Text>
            
            <View className="flex-row items-center justify-between mt-1">
              <Text className="text-sm font-bold text-emerald-600">
                {item.price} Kz
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      )}
    />
  )
}