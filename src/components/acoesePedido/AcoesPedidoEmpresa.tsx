import { useState } from 'react';
import { ActivityIndicator, TouchableOpacity, View } from 'react-native';
import { Text } from '../ui/text';

import { sendPushNotification } from '@/components/inicio/topo/notificacao';
import { PedidoProps } from '@/constants/interfaces';
import { Color } from '@/constants/styles';
import { supabase } from '@/utils/supabase';

interface Props {
  pedido: PedidoProps;
  pedidoId: string | number; // ID único da linha na tabela pedidoitem
  onAtualizado?: () => void; // Callback para recarregar a lista pai
}

export default function AcoesPedidoEmpresa({ pedido, pedidoId, onAtualizado }: Props) {
  const [loading, setLoading] = useState(false);
  const [avaliacao] = useState<number | null>(pedido.avaliacao);

  // Função auxiliar para notificar o cliente do pedido
  const notificarCliente = async (titulo: string, mensagem: string) => {
    const clienteId = pedido.user_id;
    if (!clienteId) return;

    try {
      const { data: userData, error: userError } = await supabase
        .from('profiles')
        .select('expo_push_token')
        .eq('user_id', clienteId)
        .single();

      if (userError || !userData?.expo_push_token) {
        console.log('Cliente não possui push token registado.');
        return;
      }

      const idFormatado = String(pedidoId).slice(0, 6);

      await sendPushNotification({
        expoPushToken: userData.expo_push_token,
        receptor: String(clienteId),
        titulo: titulo,
        tipo: 'respostaPedido', // Definido explicitamente conforme solicitado
        mensagem: mensagem,
      });
    } catch (err) {
      console.error('Erro ao enviar notificação para o cliente:', err);
    }
  };

  // 1. Função Genérica de Mutação de Status no Supabase
  const alterarStatusPedido = async (
    payload: Partial<PedidoProps>, 
    msgSucesso: string,
    tituloNotif: string,
    msgNotif: string
  ) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('pedidoitem')
        .update(payload)
        .eq('id', pedidoId);

      if (error) throw error;

      // Enviar a notificação para o cliente
      await notificarCliente(tituloNotif, msgNotif);

      alert(msgSucesso);
      if (onAtualizado) onAtualizado();
    } catch (err) {
      console.error('Erro ao modificar status do pedido pela empresa:', err);
      alert('Falha ao processar alteração de status.');
    } finally {
      setLoading(false);
    }
  };

  const idFormatado = String(pedidoId).slice(0, 6);

  return (
    <View className="p-4 border border-border bg-card rounded-xl gap-3 mt-2">
      <Text className="font-bold text-sm text-muted-foreground uppercase tracking-wider">Painel Administrativo (Empresa)</Text>

      {loading && <ActivityIndicator size="small" color={Color} />}

      {/* Se o pedido já foi resolvido por definitivo, encerra as ações de fluxo */}
      {pedido.resolvido ? (
        <View style={{gap:10}}>
          <Text className="p-3 border border-border rounded-lg bg-background text-sm text-foreground text-start"
              style={{ textAlignVertical: 'top' }}>
              {pedido.comentario || 'Nenhum comentário registrado.'}
            </Text>
          <View className="flex-row gap-2 justify-start my-1">
            {[1, 2, 3, 4, 5].map((estrela) => {
              const isActive = avaliacao !== null && estrela <= avaliacao;
              return (
                <TouchableOpacity 
                  key={estrela} 
                  className={`w-9 h-9 items-center justify-center rounded-md border ${
                    isActive ? 'bg-yellow-500 border-yellow-500' : 'bg-background border-border'
                  }`}
                >
                  <Text className={`font-bold text-sm ${isActive ? 'text-white' : 'text-muted-foreground'}`}>
                    ★
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ) : (
        <View className="gap-2">
          
          {/* ETAPA 1: Aceitar ou Negar */}
          {!pedido.aceite ? (
            <View className="flex-row gap-2">
              <TouchableOpacity
                disabled={loading}
                onPress={() => alterarStatusPedido(
                  { aceite: true }, 
                  'Pedido aceito com sucesso!',
                  'Pedido Aceito! ✅',
                  `O seu pedido #${idFormatado} foi aceito pela empresa.`
                )}
                className="flex-1 bg-green-600 p-3 rounded-lg items-center justify-center active:opacity-90"
              >
                <Text className="text-white font-semibold text-sm">Aceitar Pedido</Text>
              </TouchableOpacity>

              <TouchableOpacity
                disabled={loading}
                onPress={() => alterarStatusPedido(
                  { aceite: false }, 
                  'Pedido negado pela empresa.',
                  'Pedido Recusado ❌',
                  `Infelizmente o seu pedido #${idFormatado} foi recusado pela empresa.`
                )}
                className="flex-1 bg-destructive p-3 rounded-lg items-center justify-center active:opacity-90"
              >
                <Text className="text-white font-semibold text-sm">Negar</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="bg-green-100 dark:bg-green-950/20 p-2 rounded-lg">
              <Text className="text-green-700 dark:text-green-400 text-xs font-medium text-center">Pedido Confirmado/Aceito</Text>
            </View>
          )}

          {/* ETAPA 2: Finalizar/Resolver */}
          {pedido.aceite && (
            <TouchableOpacity
              disabled={loading}
              onPress={() => alterarStatusPedido(
                { resolvido: true }, 
                'Pedido marcado como Concluído e Resolvido!',
                'Pedido Concluído! 🎉',
                `O seu pedido #${idFormatado} foi marcado como resolvido. Já pode avaliá-lo!`
              )}
              className="w-full bg-blue-600 p-3 mt-1 rounded-lg items-center justify-center active:opacity-90"
            >
              <Text className="text-white font-semibold text-sm">Marcar como Resolvido</Text>
            </TouchableOpacity>
          )}   
        </View>
      )}
    </View>
  );
}