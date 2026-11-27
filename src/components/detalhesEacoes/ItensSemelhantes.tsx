import Items from '@/components/inicio/base/produtosServicos/Items';
import { Text } from '@rn-primitives/label';
import * as Location from 'expo-location'; // Certifique-se de ter instalado: npx expo install expo-location
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Color } from '@/constants/styles';
import { supabase } from '@/utils/supabase';

interface Props {
  tipo: 'produtos' | 'servicos';
  categoria: string;
  termo?: string;
}

export default function ItensSemelhantes({ tipo, categoria, termo }: Props) {
  const [produtos, setProdutos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estados para gerenciar a localização internamente
  const [coordenadas, setCoordenadas] = useState<{ latitude: number; longitude: number } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // 1. Efeito para buscar a localização do próprio dispositivo
  useEffect(() => {
    setLoading(true)
    async function obterLocalizacao() {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setErrorMsg('Permissão de localização negada.');
          setLoading(false);
          return;
        }

        let local = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        
        setCoordenadas({
          latitude: local.coords.latitude,
          longitude: local.coords.longitude,
        });
      } catch (error) {
        console.error('Erro ao obter localização:', error);
        setErrorMsg('Não foi possível obter a localização.');
        setLoading(false);
      }
    }

    obterLocalizacao();
  }, []);

  // 2. Função de busca na RPC do Supabase
  const executarBuscaHibridaCascata = async (lat: number, lng: number, texto = termo, slugCat = categoria) => {
    setLoading(true);
    try {
      const tipoMapeado = tipo === 'produtos' ? 'produto' : 'servico';
      
      const { data, error } = await supabase.rpc('buscar_itens_proximos_cascata', {
        user_lat: lat,
        user_lng: lng,
        tipo_item: tipoMapeado,
        termo_busca: (texto || '').trim(),
        categoria_slug: slugCat || '', 
        raio_max_metros: 25000,
        limite_itens: 10
      });

      if (error) throw error;

      const adaptados = (data || []).map((item: any) => ({
        id: item.subitem_id,
        title: item.nome,
        description: item.descricao,
        price: item.preco,
        thumbnail: item.imagem,
        category: item.categoria,
        estabelecimento: item.estabelecimento_nome,
        distancia: item.distancia_metros < 1000 
          ? `${Math.round(item.distancia_metros)}m` 
          : `${(item.distancia_metros / 1000).toFixed(1)}km`
      }));

      setProdutos(adaptados);
    } catch (err) {
      console.error('Erro ao processar consulta unificada:', err);
    } finally {
      setLoading(false);
    }
  };

  // 3. Dispara a busca assim que as coordenadas locais forem resolvidas ou parâmetros mudarem
  useEffect(() => {
    if (coordenadas?.latitude && coordenadas?.longitude) {
      executarBuscaHibridaCascata(coordenadas.latitude, coordenadas.longitude);
    }
  }, [tipo, coordenadas, categoria, termo]);


  return (
    <View className="p-1">
      <Text style={{fontSize:20, color:Color}} >{tipo=='servicos'?'Serviços':'Produtos'} semelhantes</Text>
      <View className='gap-2' style={{ flexDirection: 'row' }}>
  
        <View>
          {loading ? (
            <View style={{ justifyContent: 'center', alignItems: 'center'}}>
              <ActivityIndicator size='large' color={Color} />
            </View>
          ) : errorMsg ? (
            <View style={{ justifyContent: 'center', alignItems: 'center', height: 200 }} className="border border-dashed border-destructive rounded-xl p-4">
              <Text className="text-xs text-destructive text-center">{errorMsg}</Text>
            </View>
          ) : produtos.length === 0 ? (
            <View style={{ justifyContent: 'center', alignItems: 'center', height: 200 }} className="border border-dashed border-border rounded-xl p-4">
              <Text className="text-xs text-muted-foreground text-center">Nenhum resultado local atende aos critérios da busca.</Text>
            </View>
          ) : ( 
            <View style={{ alignContent: 'space-between' }}>
              <Items horizontal={true} Produtos={produtos} caminho={'/ItensDetalhe'}  />  
            </View>
          )}
        </View>
      </View>
    </View>
  );
}