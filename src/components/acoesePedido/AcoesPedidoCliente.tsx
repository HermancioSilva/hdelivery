import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, TextInput, TouchableOpacity, View } from 'react-native';
import { Text } from '../ui/text';

import SeletorLocalizacao, { ItemLocalizacao } from '@/components/inicio/outros/SeletorLocalizacao';
import { sendPushNotification } from '@/components/inicio/topo/notificacao';
import { PedidoProps } from '@/constants/interfaces';
import { Color } from '@/constants/styles';
import { supabase } from '@/utils/supabase';

interface Props {
  pedido: PedidoProps;
  pedidoId: string | number; // Aceita string ou number por segurança
  onAtualizado?: () => void;
}

export default function AcoesPedidoCliente({ pedido, pedidoId, onAtualizado }: Props) {
  const [loading, setLoading] = useState(false);
  const [novaLocalizacao, setNovaLocalizacao] = useState<ItemLocalizacao | null>(null);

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
      // Busca os tokens via RPC do Supabase (Atendentes -> Gestor -> Empresário)
      const { data: tokens, error: rpcError } = await supabase
        .rpc('buscar_push_tokens_notificacao', { 
          p_estabelecimento_id: estabelecimentoId 
        });

      if (rpcError) {
        console.error('Erro ao buscar tokens para notificação:', rpcError);
        return;
      }

      if (tokens && tokens.length > 0) {
        for (const token of tokens) {
          try {
            await sendPushNotification({
              expoPushToken: token,
              receptor: estabelecimentoId.toString(),
              titulo: titulo,
              tipo: 'pedido',
              mensagem: mensagem,
            });
          } catch (notifErr) {
            console.error('Erro ao enviar push individual:', notifErr);
          }
        }
      }
    } catch (err) {
      console.error('Erro geral ao processar notificação:', err);
    }
  };

  // 1. Ação: Salva a localização escolhida no seletor
  const handleSalvarLocalizacaoNoPedido = async () => {
    if (!novaLocalizacao || !novaLocalizacao.latitude || !novaLocalizacao.longitude) {
      Alert.alert('Aviso', 'Por favor, selecione uma localização válida ou use o GPS antes de atualizar.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('pedidoitem')
        .update({
          latitude: novaLocalizacao.latitude,
          longitude: novaLocalizacao.longitude,
        })
        .eq('id', pedidoId);

      if (error) throw error;
      
      // ✅ Conversão segura para string antes de usar o .slice()
      const idFormatado = String(pedidoId).slice(0, 6);

      // Disparar push notification de atualização de localização
      await notificarEstabelecimento(
        'Localização Atualizada 📍',
        `O cliente atualizou o local de entrega do pedido #${idFormatado}.`
      );

      Alert.alert('Sucesso', 'Localização do pedido atualizada com sucesso!');
      if (onAtualizado) onAtualizado();
    } catch (err) {
      console.error('Erro ao atualizar localização do pedido:', err);
      Alert.alert('Erro', 'Falha ao salvar a nova localização no pedido.');
    } finally {
      setLoading(false);
    }
  };

  // 2. Ação: Enviar/Atualizar Comentário e Avaliação
  const handleProntificarAvaliacao = async () => {
    if (avaliacao === null) {
      Alert.alert('Aviso', 'Por favor, selecione uma nota de 1 a 5 estrelas.');
      return;
    }
    if (!comentario.trim()) {
      Alert.alert('Aviso', 'Por favor, digite um comentário antes de enviar.');
      return;
    }
    
    setLoading(true);
    try {
      const { error } = await supabase
        .from('pedidoitem')
        .update({
          comentario: comentario.trim(),
          avaliacao: avaliacao
        })
        .eq('id', pedidoId);

      if (error) throw error;
      
      // ✅ Conversão segura para string antes de usar o .slice()
      const idFormatado = String(pedidoId).slice(0, 6);

      // Disparar push notification de avaliação
      const acaoTexto = pedido.avaliacao ? 'atualizou a avaliação' : 'avaliou o atendimento';
      await notificarEstabelecimento(
        `Novo Feedback (${avaliacao}★) ⭐`,
        `O cliente ${acaoTexto} do pedido #${idFormatado}: "${comentario.trim()}"`
      );

      Alert.alert('Sucesso', 'Avaliação registrada com sucesso!');
      if (onAtualizado) onAtualizado();
    } catch (err) {
      console.error('Erro ao enviar avaliação:', err);
      Alert.alert('Erro', 'Erro ao processar sua avaliação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="p-4 border border-border bg-card rounded-xl gap-4 mt-2">
      <Text className="font-bold text-sm text-muted-foreground uppercase">Painel do Cliente</Text>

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
                  <Text className={`font-bold text-sm ${isActive ? 'text-white' : 'text-muted-foreground'}`}>
                    {estrela}★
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