import { Text } from '@rn-primitives/label';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, TouchableOpacity, View } from 'react-native';
import Items from './items3';

// Importações dos componentes do React Native Reusables
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { Color } from '@/constants/styles';
import Feather from '@expo/vector-icons/Feather';
import MapaRapido2 from './Mapa';

// Importação do seu cliente Supabase
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/utils/supabase';

interface EstabelecimentoProximo {
  id: number;
  nome: string;
  descricao: string;
  endereco: string;
  categoria: string;
  palavras_chaves: string;
  estabelecimento_logo_url: string | null;
  latitude: number;
  longitude: number;
  distancia_metros: number;
  empresa_id: number;
  empresa_logo_url: string | null;
}

interface CategoriaFiltro {
  slug: string;
  nome: string;
  slug_pai?: string | null; // Adicionado para gerir a árvore hierárquica
}

export default function Inicio3() {
  const [estabelecimentos, setEstabelecimentos] = useState<EstabelecimentoProximo[]>([]);
  const [categorias, setCategorias] = useState<CategoriaFiltro[]>([]);
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string>('');
  const [subCategoriaSelecionada, setSubCategoriaSelecionada] = useState<string>(''); // Novo estado para a subcategoria ativa
  const [pesquisa, setPesquisa] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingLocation, setLoadingLocation] = useState(true);

  // Coordenadas geográficas com Fallback padrão para Luanda
  const [coordenadas, setCoordenadas] = useState<{ lat: number; lng: number }>({
    lat: -8.839988, 
    lng: 13.289437,
  });

  // Filtra dinamicamente as subcategorias da categoria mãe que está selecionada
  const subCategoriasFiltradas = categorias.filter(
    (cat) => categoriaSelecionada && cat.slug_pai === categoriaSelecionada
  );

  // Captura o GPS real do telemóvel do utilizador
  const obterLocalizacaoAtual = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLoadingLocation(false);
        carregarEstabelecimentos('', -8.839988, 13.289437);
        return;
      }

      let loc = await Location.getCurrentPositionAsync({});
      const gpsLat = loc.coords.latitude;
      const gpsLng = loc.coords.longitude;
      
      setCoordenadas({ lat: gpsLat, lng: gpsLng });
      setLoadingLocation(false);

      carregarEstabelecimentos('', gpsLat, gpsLng);
    } catch (error) {
      console.error(error);
      setLoadingLocation(false);
      carregarEstabelecimentos('', coordenadas.lat, coordenadas.lng);
    }
  };

  // Carrega todas as categorias para o menu lateral esquerdo e barra de topo
  const carregarCategorias = async () => {
    try {
      const { data, error } = await supabase
        .from('categorias_estabelecimentos')
        .select('slug, nome, slug_pai') // Incluído slug_pai na busca
        .order('nome', { ascending: true });

      if (error) throw error;
      if (data) setCategorias([{ slug: '', nome: 'Todos', slug_pai: null }, ...data]);
    } catch (err) {
      console.error(err);
    }
  };

  // Executa a nossa RPC tratando strings preventivamente na UI por segurança
  const carregarEstabelecimentos = async (termoFiltro: string, lat = coordenadas.lat, lng = coordenadas.lng, isCategory = false) => {
    setLoading(true);
    try {
      let termoTratado = termoFiltro.trim();

      // Se for texto digitado na pesquisa livre, limpa caracteres de quebra sintática do Postgres
      if (!isCategory) {
        termoTratado = termoTratado
          .replace(/[/()|!&:]/g, '')
          .replace(/\s+/g, ' ');
      }

      const { data, error } = await supabase.rpc('buscar_estabelecimentos_proximos', {
        termo_busca: termoTratado, 
        user_lat: lat,
        user_lng: lng,
        distancia_min_metros: 0,
        distancia_max_metros: 60000 // Busca num raio de até 25km
      });

      if (error) throw error;
      setEstabelecimentos(data || []);
    } catch (err) {
      console.error('Erro ao buscar estabelecimentos na UI:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarCategorias();
    obterLocalizacaoAtual();
  }, []);

  const handlePesquisaTexto = () => {
    setCategoriaSelecionada('');
    setSubCategoriaSelecionada('');
    carregarEstabelecimentos(pesquisa, coordenadas.lat, coordenadas.lng, false);
  };

  const handleSelecionarCategoria = (slug: string) => {
    setCategoriaSelecionada(slug);
    setSubCategoriaSelecionada(''); // Limpa a subcategoria anterior ao mudar de categoria mãe
    setPesquisa('');
    carregarEstabelecimentos(slug, coordenadas.lat, coordenadas.lng, true);
  };

  const handleSelecionarSubCategoria = (slug: string) => {
    // Alterna a seleção: se clicar na mesma subcategoria já ativa, volta a filtrar pela mãe
    const novoSlug = subCategoriaSelecionada === slug ? '' : slug;
    setSubCategoriaSelecionada(novoSlug);
    setPesquisa('');
    carregarEstabelecimentos(novoSlug || categoriaSelecionada, coordenadas.lat, coordenadas.lng, true);
  };

  // Exibe na barra lateral apenas categorias raiz (mães) ou o botão 'Todos'
  const categoriasMaes = categorias.filter(cat => cat.slug_pai === null || cat.slug === '');

  if (loadingLocation) {
    return (
      <View className="flex-1 justify-center items-center py-20">
        <ActivityIndicator size="large" color={Color} />
        <Text className="text-xs text-muted-foreground mt-2">Acedendo ao GPS...</Text>
      </View>
    );
  }

  return (
    <View style={{flex:1}} >
      {/* Formulário de Pesquisa - React Native Reusables */}
      <View>
        <View className='flex-row items-center gap-2 mb-3 w-full'>
          <View className='flex-1'>
            <Input
              style={{ color: 'white' }}
              placeholder='Pesquisar perto de si...'
              value={pesquisa}
              onChangeText={setPesquisa}
              clearButtonMode='while-editing'
              onSubmitEditing={handlePesquisaTexto}
            />
          </View>
          <Button size='icon' variant='default' onPress={handlePesquisaTexto}>
            <Feather name="search" size={18} color="white" className='text-primary-foreground' />
          </Button>
        </View>
        
        {/* SubCategorias Renderizadas Dinamicamente em Lista Horizontal */}
        {subCategoriasFiltradas.length > 0 && (
          <View className="mb-3">
            <FlatList
              horizontal
              data={subCategoriasFiltradas}
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => `sub-${item.slug}`}
              renderItem={({ item }) => {
                const isSubActive = item.slug === subCategoriaSelecionada;
                return (
                  <TouchableOpacity
                    onPress={() => handleSelecionarSubCategoria(item.slug)}
                    className={`mr-2 px-4 py-2 rounded-full border ${
                      isSubActive ? 'bg-primary border-primary' : 'bg-muted/10 border-border/40'
                    }`}
                  >
                    <Text className={`text-xs ${isSubActive ? 'text-white font-bold' : 'text-muted-foreground'}`}>
                      {item.nome}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        )}
      </View>

      <View className='gap-2' style={{ flexDirection: 'row' }}>
        {/* Coluna Esquerda: Lista de Categorias Mães */}
        <View style={{ width: '25%', maxHeight: '90%' }}>
          {categoriasMaes.length > 0 && (
            <FlatList
              data={categoriasMaes}
              renderItem={({ item }) => {
                const isActive = item.slug === categoriaSelecionada;
                return (
                  <View>
                    
                  
                  <TouchableOpacity 
                    onPress={() => handleSelecionarCategoria(item.slug)}
                    className={`py-4 px-2 border-b border-border/20 ${isActive ? 'bg-primary' : 'bg-muted/20'}`}
                  >
                    <Text numberOfLines={2} className={`text-xs ${isActive ? 'text-white font-bold' : 'text-muted-foreground'}`}>
                      {item.nome}
                    </Text>
                  </TouchableOpacity>
                  <Separator/>
                  </View>
                );
              }}
              keyExtractor={item => item.slug}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>

        {/* Coluna Direita: Feed de Cards + Botão do Mapa */}
        <View style={{ width: '70%',minHeight:'90%',height:'94%' }}>
          {loading ? (
            <View style={{ justifyContent: 'center', alignItems: 'center', height: '85%' }}>
              <ActivityIndicator size={'large'} color={Color} />
            </View>
          ) : ( 
            <View style={{height:categoriaSelecionada?'97%':'101%',alignContent:'space-between' }}>
              <Items Produtos={estabelecimentos} />
              <View>
              <MapaRapido2 MapaProps={estabelecimentos} /> 
              </View> 
            </View> 
          )}
        </View>
      </View>
    </View>
  );
}