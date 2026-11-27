import { useGlobalAlert } from '@/providers/AlertProvider';
import { useEffect, useState } from 'react';
import { ActivityIndicator, TextInput, TouchableOpacity, View } from 'react-native';
import { Text } from '../ui/text';

import SeletorLocalizacao, { ItemLocalizacao } from '@/components/inicio/outros/SeletorLocalizacao';
import { PedidoProps } from '@/constants/interfaces';
import { Color } from '@/constants/styles';
import { pedidoService } from '@/utils/pedidoService';
import { supabase } from '@/utils/supabase';

interface Props {
  pedido: PedidoProps;
  onAtualizado?: () => void;
}

export default function AcoesPedidoCliente({ pedido, onAtualizado }: Props) {
  const [loading, setLoading] = useState(false);
  const [novaLocalizacao, setNovaLocalizacao] = useState<ItemLocalizacao | null>(null);
  const {showAlert}=useGlobalAlert()

  // Estados para o formulário de avaliação
  const [comentario, setComentario] = useState(pedido.comentario || '');
  
  // Função auxiliar para garantir que convertemos o valor do ENUM (string) para número válido
  const obterNotaInicial = (valor: any): number | null => {
    if (!valor) return null;
    const nota = parseInt(valor, 10);
    return isNaN(nota) ? null : nota;
  };

  // Estado da avaliação inicializado com a função de limpeza
  const [avaliacao, setAvaliacao] = useState<number | null>(obterNotaInicial(pedido.avaliacao));

  // Sincroniza o estado imediatamente se as props mudarem
  useEffect(() => {
    setAvaliacao(obterNotaInicial(pedido.avaliacao));
    if (pedido.comentario) {
      setComentario(pedido.comentario);
    }
  }, [pedido.avaliacao, pedido.comentario]);

  // Função auxiliar para disparar notificações para o estabelecimento do pedido
  const notificarEstabelecimento = async (titulo: string, mensagem: string) => {
    const estabelecimentoId = pedido.estabelecimento?.id;
    if (!estabelecimentoId) return;

    try {
      await pedidoService.notificacaoEstabelecimento({id:estabelecimentoId, titulo, mensagem})
    } catch (err) {
      console.error('Erro geral ao processar notificação:', err);
    }
  };

  // 1. Ação: Salva a localização escolhida no seletor
  const handleSalvarLocalizacaoNoPedido = async () => {
    if (!novaLocalizacao || !novaLocalizacao.latitude || !novaLocalizacao.longitude) {
      showAlert({title:'Aviso',message:'Por favor, selecione uma localização válida ou use o GPS antes de atualizar.'})
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('pedido')
        .update({
          latitude: novaLocalizacao.latitude,
          longitude: novaLocalizacao.longitude,
        })
        .eq('id', pedido.id);

      if (error) throw error;
      
      const idFormatado = String(pedido.codigo_pedido)

      // Disparar push notification de atualização de localização
      await notificarEstabelecimento(
        'Localização Atualizada 📍',
        `O cliente atualizou o local de entrega do pedido #${idFormatado}.`
      );
      showAlert({title:'Sucesso',message:'Localização do pedido atualizada com sucesso!'})
      if (onAtualizado) onAtualizado();
    } catch (err) {
      console.error('Erro ao atualizar localização do pedido:', err);
      showAlert({title:'Erro',message:'Falha ao salvar a nova localização no pedido.'})
    } finally {
      setLoading(false);
    }
  };

  // 2. Ação: Enviar/Atualizar Comentário e Avaliação
  const handleProntificarAvaliacao = async () => {
    if (avaliacao === null) {
      showAlert({title:'Aviso',message:'Por favor, selecione uma nota de 1 a 5 estrelas.'})
      return;
    }
    if (!comentario.trim()) {
      showAlert({title:'Aviso',message:'Por favor, digite um comentário antes de enviar.'})
      return;
    }
    
    setLoading(true);
    try {
      const { error } = await supabase
        .from('pedido')
        .update({
          comentario: comentario.trim(),
          avaliacao: avaliacao
        })
        .eq('id', pedido.id);

      if (error) throw error;

      const idFormatado = String(pedido.id).slice(0, 6);

      // Disparar push notification de avaliação
      const acaoTexto = pedido.avaliacao ? 'atualizou a avaliação' : 'avaliou o atendimento';
      await notificarEstabelecimento(
        `Novo Feedback (${avaliacao}★) ⭐`,
        `O cliente ${acaoTexto} do pedido #${idFormatado}: "${comentario.trim()}"`
      );
      showAlert({title:'Sucesso',message:'Avaliação registrada com sucesso!'})
      if (onAtualizado) onAtualizado();
    } catch (err) {
      console.error('Erro ao enviar avaliação:', err);
      showAlert({title:'Erro',message:'Erro ao processar sua avaliação.'})
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="p-4 border border-border rounded-xl gap-4 mt-2">
      <Text className="font-bold text-sm text-muted-foreground uppercase tracking-wider">Painel do Cliente</Text>

      {loading && <ActivityIndicator size="small" color={Color} />}

      {/* Ação 1: Atualizar Localização usando o Seletor */}
      {!pedido.resolvido && (
        <View className="gap-3 border-b border-border pb-4">
          <SeletorLocalizacao onLocalizacaoSelecionada={setNovaLocalizacao} />
          
          <TouchableOpacity 
            disabled={loading}
            onPress={handleSalvarLocalizacaoNoPedido}
            className="bg-primary p-3 rounded-lg items-center justify-center active:opacity-80 mt-2"
          >
            <Text className="text-primary-foreground font-semibold text-sm">Atualizar Localização do Pedido</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Ação 2: Avaliação por Estrelas */}
      {pedido.resolvido ? (
        <View className="gap-3 pt-1">
          <Text className="font-semibold text-sm">
            {pedido.avaliacao ? 'Sua Avaliação anterior:' : 'Avalie o Atendimento:'}
          </Text>
          
          {/* Seleção de Notas de 1 a 5 */}
          <View className="flex-row gap-2 justify-start my-1">
            {[1, 2, 3, 4, 5].map((estrela) => {
              const isActive = avaliacao !== null && estrela <= avaliacao;
              
              return (
                <TouchableOpacity 
                  key={estrela} 
                  onPress={() => setAvaliacao(estrela)}
                  className={`w-9 h-9 items-center justify-center rounded-md border ${
                    isActive ? 'bg-yellow-500 border-yellow-500' : 'bg-background border-border'
                  }`}
                >

                  <Text style={{color:isActive?'white':'gray'}} className={`font-bold text-sm}`}>
                    ★
                  </Text>

                </TouchableOpacity>
              );
            })}
          </View>

          <TextInput
            placeholder="Deixe um comentário sobre a sua experiência..."
            placeholderTextColor="#888"
            multiline
            numberOfLines={3}
            value={comentario}
            onChangeText={setComentario}
            className="p-3 border border-border rounded-lg bg-background text-sm text-foreground text-start"
            style={{ textAlignVertical: 'top' }}
          />

          <TouchableOpacity 
            disabled={loading}
            onPress={handleProntificarAvaliacao}
            className="bg-green-600 p-2.5 rounded-lg items-center justify-center active:opacity-80"
          >
            <Text className="text-white font-medium text-xs">
              {pedido.avaliacao ? 'Atualizar Avaliação' : 'Enviar Avaliação Final'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="bg-muted p-3 rounded-lg">
          <Text className="text-muted-foreground text-xs text-center">Os campos de comentário e nota abrirão assim que o pedido for resolvido pela empresa.</Text>
        </View>
      )}
    </View>
  );
}