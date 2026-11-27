import { Text } from '@/components/ui/text';
import { supabase } from '@/utils/supabase';
import Feather from '@expo/vector-icons/Feather';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';

import { ConfigurarSubitemModal, ModoModal } from './adicionar-itens/ConfigurarSubitemModal';
import { ItemGlobal, ItemGlobalCard } from './adicionar-itens/ItemGlobalCard';
import { SubItemAtivo, SubitemAtivoCard, TempoUnidade, TipoAtendimento } from './adicionar-itens/SubitemAtivoCard';

interface Props {
  estabelecimento: string;
  empresa: string;
}

export default function AdicionarItensAoEstabelecimento({ estabelecimento, empresa }: Props) {
  const [itensGlobais, setItensGlobais] = useState<ItemGlobal[]>([]);
  const [subItensAtivos, setSubItensAtivos] = useState<SubItemAtivo[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados do Modal
  const [modalVisivel, setModalVisivel] = useState(false);
  const [modoModal, setModoModal] = useState<ModoModal>('criar');

  // Entidade em edição ou criação
  const [itemSelecionado, setItemSelecionado] = useState<ItemGlobal | null>(null);
  const [subitemEmEdicao, setSubitemEmEdicao] = useState<SubItemAtivo | null>(null);

  // Campos do formulário do modal
  const [preco, setPreco] = useState('');
  const [tipoAtendimento, setTipoAtendimento] = useState<TipoAtendimento>('local');
  const [tempoValor, setTempoValor] = useState('');
  const [tempoUnidade, setTempoUnidade] = useState<TempoUnidade>('minutos');
  const [salvandoSubitem, setSalvandoSubitem] = useState(false);

  const carregarDadosDoMercado = async () => {
    if (!empresa || !estabelecimento) return setLoading(false);

    try {
      const { data: dataSub, error: errorSub } = await supabase
        .from('subitens')
        .select('id, preco, tipo_atendimento, tempo_estimado_valor, tempo_estimado_unidade, item, itens(id, nome, descricao, imagem)')
        .eq('estabelecimento', estabelecimento);

      if (errorSub) throw errorSub;

      const ativosMapeados: SubItemAtivo[] = (dataSub || []).map((si: any) => ({
        id: si.id,
        preco: si.preco,
        tipo_atendimento: si.tipo_atendimento || 'local',
        tempo_estimado_valor: si.tempo_estimado_valor,
        tempo_estimado_unidade: si.tempo_estimado_unidade,
        item_id: si.itens?.id,
        nome: si.itens?.nome || 'Sem Nome',
        descricao: si.itens?.descricao || 'Sem descrição global.',
        imagem: si.itens?.imagem || '',
      }));

      setSubItensAtivos(ativosMapeados);

      const idsJaAdicionados = ativosMapeados.map((si) => si.item_id);

      let query = supabase
        .from('itens')
        .select('id, nome, descricao, tipo, imagem, palavras_chaves, categoria')
        .eq('empresa', empresa);

      if (idsJaAdicionados.length > 0) {
        query = query.not('id', 'in', `(${idsJaAdicionados.join(',')})`);
      }

      const { data: dataItens, error: errorItens } = await query;
      if (errorItens) throw errorItens;

      setItensGlobais(dataItens || []);
    } catch (error: any) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível carregar o catálogo de itens: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarDadosDoMercado();
    if (!estabelecimento) return;

    const canal = supabase
      .channel(`realtime:subitens_estabelecimento_${estabelecimento}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'subitens',
          filter: `estabelecimento=eq.${estabelecimento}`,
        },
        carregarDadosDoMercado
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canal);
    };
  }, [empresa, estabelecimento]);

  const abrirModalCriacao = (item: ItemGlobal) => {
    setModoModal('criar');
    setItemSelecionado(item);
    setSubitemEmEdicao(null);
    setPreco('');
    setTipoAtendimento('local');
    setTempoValor('');
    setTempoUnidade('minutos');
    setModalVisivel(true);
  };

  const abrirModalEdicao = (subitem: SubItemAtivo) => {
    setModoModal('editar');
    setSubitemEmEdicao(subitem);
    setItemSelecionado(null);
    setPreco(subitem.preco.toString());
    setTipoAtendimento(subitem.tipo_atendimento || 'local');
    setTempoValor(subitem.tempo_estimado_valor ? subitem.tempo_estimado_valor.toString() : '');
    setTempoUnidade(subitem.tempo_estimado_unidade || 'minutos');
    setModalVisivel(true);
  };

  const fecharModal = () => {
    setModalVisivel(false);
    setItemSelecionado(null);
    setSubitemEmEdicao(null);
  };

  const salvarSubitem = async () => {
    const precoNumerico = parseFloat(preco.replace(',', '.'));
    const tempoValorNumerico = tempoValor ? parseInt(tempoValor, 10) : null;

    if (!preco || isNaN(precoNumerico) || precoNumerico <= 0) {
      Alert.alert('Atenção', 'Por favor, insira um preço válido.');
      return;
    }

    setSalvandoSubitem(true);
    try {
      const payload = {
        preco: precoNumerico,
        tipo_atendimento: tipoAtendimento,
        tempo_estimado_valor: tempoValorNumerico,
        tempo_estimado_unidade: tempoValorNumerico ? tempoUnidade : null,
      };

      if (modoModal === 'criar' && itemSelecionado) {
        const { error } = await supabase.from('subitens').insert([
          {
            ...payload,
            item: itemSelecionado.id,
            estabelecimento: estabelecimento,
          },
        ]);
        if (error) throw error;
        Alert.alert('Sucesso', `${itemSelecionado.nome} ativado com sucesso!`);
      } else if (modoModal === 'editar' && subitemEmEdicao) {
        const { error } = await supabase
          .from('subitens')
          .update(payload)
          .eq('id', subitemEmEdicao.id);
        if (error) throw error;
        Alert.alert('Sucesso', `${subitemEmEdicao.nome} atualizado com sucesso!`);
      }

      fecharModal();
      await carregarDadosDoMercado();
    } catch (error: any) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível guardar as alterações: ' + error.message);
    } finally {
      setSalvandoSubitem(false);
    }
  };

  const removerSubItem = (subItemId: number, nome: string) => {
    Alert.alert(
      'Remover do Local',
      `Desejas eliminar o subitem de "${nome}" deste estabelecimento?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar Subitem',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const { error } = await supabase.from('subitens').delete().eq('id', subItemId);
              if (error) throw error;
              await carregarDadosDoMercado();
            } catch (error: any) {
              console.error(error);
              Alert.alert('Erro', 'Não foi possível remover o subitem: ' + error.message);
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const obterIniciais = (nome: string) => {
    const partes = nome?.trim().split(' ') || [];
    if (partes.length < 1) return 'IT';
    return partes.length > 1
      ? `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase()
      : partes[0].substring(0, 2).toUpperCase();
  };

  if (loading) {
    return (
      <View className="py-8 justify-center items-center flex-1">
        <ActivityIndicator color="#0056ff" size="small" />
        <Text className="text-xs text-muted-foreground mt-2">A carregar dados do mercado...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="gap-5 p-1">
      {/* SECÇÃO 1: CATÁLOGO DE ITENS DISPONÍVEIS */}
      <View className="gap-2">
        <View className="flex-row justify-between items-center px-1">
          <View>
            <Text className="font-bold text-base text-white">Adicionar Item ao Local</Text>
            <Text className="text-xs text-muted-foreground">
              Selecione um item do catálogo global para configurar
            </Text>
          </View>
          <TouchableOpacity
            onPress={carregarDadosDoMercado}
            className="p-2 bg-muted rounded-full active:scale-95"
          >
            <Feather name="refresh-cw" size={12} className="text-foreground" />
          </TouchableOpacity>
        </View>

        {itensGlobais.length === 0 ? (
          <View className="border border-dashed border-border rounded-xl p-4 items-center justify-center bg-muted/5">
            <Text className="text-xs text-muted-foreground text-center">
              Todos os itens globais já estão ativos neste local.
            </Text>
          </View>
        ) : (
          <FlatList
            data={itensGlobais}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => `disp-${item.id}`}
            contentContainerStyle={{ gap: 12, paddingRight: 16, paddingVertical: 4 }}
            renderItem={({ item }) => (
              <ItemGlobalCard
                item={item}
                onSelect={abrirModalCriacao}
                obterIniciais={obterIniciais}
              />
            )}
          />
        )}
      </View>

      {/* SECÇÃO 2: SUBITENS ATIVOS */}
      <View className="gap-2 border-t border-border/20 pt-4">
        <View className="px-1">
          <Text className="font-bold text-base text-white">Subitens Ativos na Filial</Text>
          <Text className="text-xs text-muted-foreground">
            {`${subItensAtivos.length} ${
              subItensAtivos.length === 1 ? 'subitem listado' : 'subitens listados'
            }`}
          </Text>
        </View>

        {subItensAtivos.length === 0 ? (
          <View className="border border-dashed border-border rounded-xl p-6 items-center justify-center bg-muted/10">
            <Feather name="package" size={20} className="text-muted-foreground mb-1" />
            <Text className="text-xs text-muted-foreground text-center">
              Nenhum subitem ativo neste local.
            </Text>
          </View>
        ) : (
          <View className="gap-2 pb-4">
            {subItensAtivos.map((si) => (
              <SubitemAtivoCard
                key={`ativ-${si.id}`}
                subitem={si}
                onEdit={abrirModalEdicao}
                onRemove={removerSubItem}
                obterIniciais={obterIniciais}
              />
            ))}
          </View>
        )}
      </View>

      {/* MODAL REUTILIZÁVEL VIA DIALOG DO REACT NATIVE REUSABLES */}
      <ConfigurarSubitemModal
        visivel={modalVisivel}
        modo={modoModal}
        itemOuSubitem={modoModal === 'criar' ? itemSelecionado : subitemEmEdicao}
        preco={preco}
        setPreco={setPreco}
        tipoAtendimento={tipoAtendimento}
        setTipoAtendimento={setTipoAtendimento}
        tempoValor={tempoValor}
        setTempoValor={setTempoValor}
        tempoUnidade={tempoUnidade}
        setTempoUnidade={setTempoUnidade}
        salvando={salvandoSubitem}
        onClose={fecharModal}
        onSave={salvarSubitem}
        obterIniciais={obterIniciais}
      />
    </ScrollView>
  );
}