import { Color } from '@/constants/styles'
import { supabase } from '@/utils/supabase'
import { useQuery } from '@tanstack/react-query'
import { ActivityIndicator, FlatList, View } from 'react-native'
import Imagem from '../inicio/outros/Imagem'

// Função isolada para buscar as URLs no Supabase
async function fetchImagensSecundarias(id: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('imagem_item')
    .select('url')
    .eq('item', id)

  if (error) throw error
  return (data || []).map((img: { url: string }) => img.url)
}

export default function OutrasImagens({ id }: { id: string | undefined }) {
  const { data: imagens = [], isLoading } = useQuery({
    queryKey: ['imagens-secundarias', id],
    queryFn: () => fetchImagensSecundarias(id!),
    enabled: !!id, // Só executa a query se o 'id' existir
    staleTime: 1000 * 60 * 30, // 30 minutos de cache local
  })

  if (isLoading) {
    return (
      <View style={{ paddingVertical: 10, alignItems: 'center' }}>
        <ActivityIndicator size="small" color={Color} />
      </View>
    )
  }

  if (imagens.length === 0) return null

  return (
    <FlatList
      data={imagens}
      horizontal
      showsHorizontalScrollIndicator={false}
      renderItem={({ item }) => (
        <View style={{ marginRight: 10 }}>
          <Imagem w={100} y={100} r={10} url={item} c={Color} />
        </View>
      )}
      keyExtractor={(item, index) => `${item}-${index}`}
    />
  )
}