import Imagem from '@/components/inicio/outros/Imagem';
import { SubItem } from '@/constants/interfaces';
import { Color } from '@/constants/styles';
import Feather from '@expo/vector-icons/Feather';
import { useTheme } from 'expo-router';
import { useState } from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import OutrasImagens from './OutrasImagens';

interface DetalheItensProps {
  SubItem: SubItem;
}

const DetalheItens = ({ SubItem }: DetalheItensProps) => {
  const Tema = useTheme();
  const tema = Tema.dark;
  const [modalVisivel, setModalVisivel] = useState(false);

  if (!SubItem) return null;

  const descricaoTexto = SubItem.item?.descricao || 'Sem descrição disponível.';

  // Configuração visual do Tipo de Atendimento
  const getAtendimentoInfo = (tipo?: string) => {
    switch (tipo) {
      case 'domicilio':
        return { 
          titulo: 'Ao Domicílio', 
          subtitulo: 'Prestador vai até você', 
          icone: 'home' as const 
        };
      case 'local':
        return { 
          titulo: 'No Estabelecimento', 
          subtitulo: 'Atendimento no local', 
          icone: 'map-pin' as const 
        };
      case 'ambos':
        return { 
          titulo: 'Local ou Domicílio', 
          subtitulo: 'Escolha como preferir', 
          icone: 'check-circle' as const 
        };
      default:
        return { 
          titulo: 'No Estabelecimento', 
          subtitulo: 'Atendimento no local', 
          icone: 'map-pin' as const 
        };
    }
  };

  const atendimento = getAtendimentoInfo(SubItem.tipo_atendimento);

  // Formatação amigável do tempo estimado com valor e unidade
  const formatarTempoEstimado = () => {
    if (!SubItem.tempo_estimado_valor) return null;
    const valor = SubItem.tempo_estimado_valor;
    const unidade = SubItem.tempo_estimado_unidade || 'minutos';
    return `${valor} ${unidade}`;
  };

  const tempoEstimadoTexto = formatarTempoEstimado();

  return (
    <View className="flex-col gap-5 p-1">
      {/* 1. SEÇÃO PRINCIPAL: IMAGEM + TÍTULO + PREÇO */}
      <View className="flex-row gap-4 items-start">
        <View className="shadow-sm rounded-2xl overflow-hidden border border-border/30">
          <Imagem 
            r={12} 
            w={130} 
            y={130} 
            url={SubItem.item?.imagem} 
            c={Color} 
          />
        </View>

        <View className="flex-1 justify-between min-h-[130px] py-1">
          <View>
            <Text 
              className={`text-xl font-extrabold ${tema ? 'text-white' : 'text-slate-900'} leading-snug`} 
              numberOfLines={2}
            >
              {SubItem.item?.nome || 'Produto sem nome'}
            </Text>
          </View>
          
          <View className="mt-2">
            <Text className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
              Preço
            </Text>
            <Text className="text-2xl font-black text-emerald-600 dark:text-emerald-500">
              {Number(SubItem.preco).toLocaleString('pt-AO')} Kz
            </Text>
          </View>
        </View>
      </View>

      {/* 2. CARD DE INFORMAÇÕES CHAVE (Atendimento & Tempo Estimado) */}
      <View className="bg-muted/15 dark:bg-zinc-900/60 p-4 rounded-2xl border border-border/40 gap-3">
        <View className="flex-row items-center justify-between gap-2">
          
          {/* Bloco: Tipo de Atendimento */}
          <View className="flex-1 flex-row items-center gap-3">
            <View className="p-2.5 rounded-xl bg-primary/10 items-center justify-center">
              <Feather name={atendimento.icone} size={20} color={Color} />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                Modalidade
              </Text>
              <Text className="text-sm font-bold text-foreground">
                {atendimento.titulo}
              </Text>
              <Text className="text-[11px] text-muted-foreground" numberOfLines={1}>
                {atendimento.subtitulo}
              </Text>
            </View>
          </View>

          {/* Divisor vertical caso exista tempo estimado */}
          {!!tempoEstimadoTexto && (
            <View className="w-[1px] h-10 bg-border/60 mx-1" />
          )}

          {/* Bloco: Tempo Estimado (Valor + Unidade) */}
          {!!tempoEstimadoTexto && (
            <View className="flex-1 flex-row items-center gap-3 pl-1">
              <View className="p-2.5 rounded-xl bg-amber-500/10 items-center justify-center">
                <Feather name="clock" size={20} color="#f59e0b" />
              </View>
              <View className="flex-1">
                <Text className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                  Estimativa
                </Text>
                <Text className="text-sm font-bold text-foreground">
                  {tempoEstimadoTexto}
                </Text>
                <Text className="text-[11px] text-muted-foreground">
                  Tempo previsto
                </Text>
              </View>
            </View>
          )}

        </View>
      </View>

      {/* 3. RESUMO DA DESCRIÇÃO COM ACESSO AO MODAL */}
      <View className="bg-muted/10 p-3.5 rounded-2xl border border-border/20">
        <Text className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
          Descrição
        </Text>
        <TouchableOpacity 
          activeOpacity={0.7} 
          onPress={() => setModalVisivel(true)}
        >
          <Text 
            className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed" 
            numberOfLines={2}
          >
            {descricaoTexto}
          </Text>
          {descricaoTexto.length > 70 && (
            <Text style={{ color: Color }} className="text-xs font-bold mt-1.5">
              Ler descrição completa →
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* MODAL NATIVO COM DESCRIÇÃO COMPLETA */}
      <Modal
        visible={modalVisivel}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setModalVisivel(false)}
      >
        <TouchableOpacity 
          activeOpacity={1} 
          onPress={() => setModalVisivel(false)} 
          className="flex-1 justify-center items-center bg-black/60 px-6"
        >
          <TouchableOpacity 
            activeOpacity={1} 
            style={{ width: 350 }} 
            className="max-h-[70%] bg-white dark:bg-zinc-900 rounded-[30px] p-6 border border-slate-200 dark:border-zinc-800 shadow-2xl flex-col"
          >
            <View className="mb-3">
              <Text className="text-sm font-bold uppercase tracking-widest text-slate-400 dark:text-zinc-500">
                Descrição Completa
              </Text>
            </View>

            <ScrollView style={{ maxHeight: 800 }}>
              <Text className="text-base leading-relaxed text-slate-800 dark:text-zinc-200 font-medium pb-4">
                {descricaoTexto}
              </Text>
            </ScrollView>

            <TouchableOpacity 
              onPress={() => setModalVisivel(false)}
              className="bg-primary w-full py-3.5 rounded-full items-center justify-center active:opacity-90 mt-2"
            >
              <Text className="text-white font-bold text-sm">
                Fechar
              </Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* 4. GALERIA SECUNDÁRIA DE IMAGENS */}
      <View className="border-t border-border/30 pt-4">
        <Text className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Mais Imagens
        </Text>
        <OutrasImagens id={SubItem.item?.id} />
      </View>
    </View>
  );
};

export default DetalheItens;