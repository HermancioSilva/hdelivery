import { Text } from '@rn-primitives/label';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, TouchableOpacity, View } from 'react-native';
import FiltrosModal from './FiltrosModal';
import Items from './Items';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

import { Color } from '@/constants/styles';
import { supabase } from '@/utils/supabase';
import Feather from '@expo/vector-icons/Feather';

interface Props {
  tipo: 'produtos' | 'servicos';
  latitude: number | null; 
  longitude: number | null; 
}

interface CategoriaEstrutura {
  slug: string;
  nome: string;
  slug_pai: string | null;
}

const LIMITE = 20;

// API Call: Categorias
async function fetchCategorias(tipo: 'produtos' | 'servicos'): Promise<CategoriaEstrutura[]> {
  const tipoMapeado = tipo === 'produtos' ? 'produto' : 'servico';
  const { data, error } = await supabase
    .from('categorias')
    .select('slug, nome, slug_pai')
    .eq('tipo', tipoMapeado)
    .order('nome', { ascending: true });

  if (error) throw error;
  return data || [];
}

// API Call: Itens Paginados (RPC) com suporte a preço e shopping
async function fetchItensProximos({
  latitude,
  longitude,
  tipo,
  termoBusca,
  categoriaSlug,
  precoMin,
  precoMax,
  shoppingId,
  pageParam = 0,
}: {
  latitude: number;
  longitude: number;
  tipo: 'produtos' | 'servicos';
  termoBusca: string;
  categoriaSlug: string;
  precoMin?: number | null;
  precoMax?: number | null;
  shoppingId?: string | null;
  pageParam?: number;
}) {
  const tipoMapeado = tipo === 'produtos' ? 'produto' : 'servico';

  const { data, error } = await supabase.rpc('buscar_itens_proximos_cascata3', {
    user_lat: latitude,
    user_lng: longitude,
    tipo_item: tipoMapeado,
    termo_busca: termoBusca.trim(),
    categoria_slug: categoriaSlug || '',
    raio_max_metros: 60000,
    limite_por_pagina: LIMITE,
    deslocamento: pageParam,
    p_preco_min: precoMin || null,
    p_preco_max: precoMax || null,
    p_shopping_id: shoppingId || null,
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
    distancia:
      item.distancia_metros < 1000
        ? `${Math.round(item.distancia_metros)}m`
        : `${(item.distancia_metros / 1000).toFixed(1)}km`,
    is_destaque: item.is_destaque,
  }));

  return {
    items: adaptados,
    nextOffset: adaptados.length < LIMITE ? null : pageParam + LIMITE,
  };
}

export default function Inicio({ tipo, latitude, longitude }: Props) {
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string>('');
  const [subCategoriaSelecionada, setSubCategoriaSelecionada] = useState<string>('');
  const [pesquisa, setPesquisa] = useState('');
  const [termoAtivo, setTermoAtivo] = useState('');

  // Estados do Modal de Filtros Avançados
  const [modalFiltroVisible, setModalFiltroVisible] = useState(false);
  const [filtros, setFiltros] = useState({
    precoMin: '',
    precoMax: '',
    shoppingId: '',
  });

  // Query 1: Caching de Categorias
  const { data: categorias = [] } = useQuery({
    queryKey: ['categorias', tipo],
    queryFn: () => fetchCategorias(tipo),
    staleTime: 1000 * 60 * 60,
  });

  const categoriasMaes = categorias.filter((cat) => cat.slug_pai === null);

  useEffect(() => {
    if (categoriasMaes.length > 0 && !categoriaSelecionada && !termoAtivo) {
      const indiceAleatorio = Math.floor(Math.random() * categoriasMaes.length);
      setCategoriaSelecionada(categoriasMaes[indiceAleatorio].slug);
    }
  }, [categorias]);

  const slugAtual = subCategoriaSelecionada || categoriaSelecionada;

  // Query 2: Caching & Paginação Infinita com os filtros na queryKey
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ['itens-proximos', tipo, latitude, longitude, termoAtivo, slugAtual, filtros],
    queryFn: ({ pageParam = 0 }) =>
      fetchItensProximos({
        latitude: latitude!,
        longitude: longitude!,
        tipo,
        termoBusca: termoAtivo,
        categoriaSlug: slugAtual,
        precoMin: filtros.precoMin ? Number(filtros.precoMin) : null,
        precoMax: filtros.precoMax ? Number(filtros.precoMax) : null,
        shoppingId: filtros.shoppingId || null,
        pageParam,
      }),
    getNextPageParam: (lastPage) => lastPage.nextOffset,
    initialPageParam: 0,
    enabled: latitude !== null && longitude !== null,
    staleTime: 1000 * 60 * 5,
  });

  const produtos = data?.pages.flatMap((page) => page.items) || [];

  const subCategoriasFiltradas = categorias.filter(
    (cat) => categoriaSelecionada && cat.slug_pai === categoriaSelecionada
  );

  if (latitude === null || longitude === null) {
    return (
      <View className="flex-1 justify-center items-center p-6 my-10">
        <View className="bg-muted/10 p-6 rounded-2xl items-center border border-border/40 w-full max-w-sm">
          <View className="bg-primary/10 p-4 rounded-full mb-4">
            <Feather name="map-pin" size={32} color={Color} />
          </View>

          <Text className="text-lg font-bold text-center mb-2">
            Localização necessária
          </Text>

          <Text className="text-sm text-muted-foreground text-center mb-4">
            Precisamos do seu acesso à localização para encontrar{' '}
            {tipo === 'produtos' ? 'produtos' : 'serviços'} próximos de si.
          </Text>
        </View>
      </View>
    );
  }

  const handlePesquisaTexto = () => {
    setCategoriaSelecionada('');
    setSubCategoriaSelecionada('');
    setTermoAtivo(pesquisa);
  };

  const handleSelecionarCategoria = (slug: string) => {
    setCategoriaSelecionada(slug);
    setSubCategoriaSelecionada('');
    setPesquisa('');
    setTermoAtivo('');
  };

  const handleSelecionarSubCategoria = (slug: string) => {
    const novoSlug = subCategoriaSelecionada === slug ? '' : slug;
    setSubCategoriaSelecionada(novoSlug);
    setPesquisa('');
    setTermoAtivo('');
  };

  const carregarMaisItens = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return (
    <View className="p-1">
      <View>
        <View className="flex-row items-center gap-2 mb-3 w-full">
          <View className="flex-1">
            <Input
              style={{ color: 'white' }}
              placeholder={
                tipo === 'produtos'
                  ? 'Pesquisar produtos perto de si...'
                  : 'Pesquisar serviços perto de si...'
              }
              value={pesquisa}
              onChangeText={(txt) => {
                setPesquisa(txt);
                setTermoAtivo(txt);
              }}
              clearButtonMode="while-editing"
              onSubmitEditing={handlePesquisaTexto}
            />
          </View>
          
          <Button size="icon" variant="default" onPress={handlePesquisaTexto}>
            <Feather name="search" size={18} color="white" className="text-primary-foreground" />
          </Button>

          {/* Botão de Filtro Avançado adicionado */}
          <Button 
            size="icon" 
            variant="outline" 
            onPress={() => setModalFiltroVisible(true)}
            className={(filtros.precoMin || filtros.precoMax || filtros.shoppingId) ? 'border-primary bg-primary/10' : ''}
          >
            <Feather name="sliders" size={18} color={Color} />
          </Button>
        </View>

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
                    <Text
                      className={`text-xs ${
                        isSubActive ? 'text-white font-bold' : 'text-muted-foreground'
                      }`}
                    >
                      {item.nome}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        )}
      </View>

      <View className="gap-2" style={{ flexDirection: 'row' }}>
        <View style={{ width: '25%', maxHeight: '90%' }}>
          {categoriasMaes.length > 0 && (
            <FlatList
              data={categoriasMaes}
              keyExtractor={(item) => `cat-${item.slug}`}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const isActive = item.slug === categoriaSelecionada;
                return (
                  <View>
                    <TouchableOpacity
                      onPress={() => handleSelecionarCategoria(item.slug)}
                      className={`py-4 px-2 border-b border-border/20 ${
                        isActive ? 'bg-primary' : 'bg-muted/20'
                      }`}
                    >
                      <Text
                        numberOfLines={2}
                        className={`text-xs ${
                          isActive ? 'text-white font-bold' : 'text-muted-foreground'
                        }`}
                      >
                        {item.nome}
                      </Text>
                    </TouchableOpacity>
                    <Separator />
                  </View>
                );
              }}
            />
          )}
        </View>

        <View style={{ width: '70%', minHeight: '90%', height: '100%' }}>
          {isLoading ? (
            <View style={{ justifyContent: 'center', alignItems: 'center', height: '85%' }}>
              <ActivityIndicator size="large" color={Color} />
            </View>
          ) : produtos.length === 0 ? (
            <View
              style={{ justifyContent: 'center', alignItems: 'center', height: 200 }}
              className="border border-dashed border-border rounded-xl p-4"
            >
              <Text className="text-xs text-muted-foreground text-center">
                Nenhum resultado local atende aos critérios da busca.
              </Text>
            </View>
          ) : (
            <View style={{ height: '100%', maxHeight: '100%', alignContent: 'space-between' }}>
              <Items
                horizontal={false}
                Produtos={produtos}
                caminho={'/ItensDetalhe'}
                onCarregarMais={carregarMaisItens}
                carregandoMais={isFetchingNextPage}
              />
            </View>
          )}
        </View>
      </View>

      {/* Modal de Filtros Avançados */}
      <FiltrosModal
        visible={modalFiltroVisible}
        onClose={() => setModalFiltroVisible(false)}
        filtroAtual={filtros}
        onAplicar={(novosFiltros) => setFiltros(novosFiltros)}
      />
    </View>
  );
}