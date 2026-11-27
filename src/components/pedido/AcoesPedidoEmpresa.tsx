import { useGlobalAlert } from '@/providers/AlertProvider';
import { useState } from 'react';
import { ActivityIndicator, TouchableOpacity, View } from 'react-native';
import { Text } from '../ui/text';

import { PedidoProps } from '@/constants/interfaces';
import { Color } from '@/constants/styles';
import { supabase } from '@/utils/supabase';
import NavegacaoButtons from '../inicio/outros/NavegacaoButtons';
import { sendPushNotification } from '../inicio/topo/notificacao';
import { CustomButton } from '../ui/custom-button';
import SelecionarEntregador from './SelecionarEntregador';

interface Props {
  quem?:'hd_empresa'|'entregador'| null, 
  pedido: PedidoProps;
  onAtualizado?: () => void; // Callback para recarregar a lista pai
}

export default function AcoesPedidoEmpresa({ pedido, onAtualizado,quem }: Props) {
  const [loading, setLoading] = useState(false);
  const [avaliacao] = useState<number | null>(pedido.avaliacao);
  const {showAlert}=useGlobalAlert()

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

      const idFormatado = String(pedido.id).slice(0, 6);
      
      await sendPushNotification({
        expoPushToken: userData.expo_push_token,
        receptor: String(clienteId),
        titulo: titulo,
        tipo: 'respostaPedido', // Definido explicitamente conforme solicitado
        mensagem: mensagem,
        is_funcionario:false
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
        .from('pedido')
        .update(payload)
        .eq('id', pedido.id);

      if (error) throw error;

      // Enviar a notificação para o cliente
      await notificarCliente(tituloNotif, msgNotif);

      showAlert({message:msgSucesso,})
      if (onAtualizado) onAtualizado();
    } catch (err) {
      console.error('Erro ao modificar status do pedido pela empresa:', err);
      showAlert({message:'Falha ao processar alteração de status.'})
    } finally {
      setLoading(false);
    }
  };

  const idFormatado = String(pedido.codigo_pedido)

  return (
    <View className="p-4 border border-gray-100 rounded-xl gap-3 mt-2">
      <Text className="font-bold text-sm text-muted-foreground uppercase tracking-wider">Painel Administrativo (Empresa)</Text>

      {loading && <ActivityIndicator size="small" color={Color} />}

      {/* Se o pedido já foi resolvido por definitivo, encerra as ações de fluxo */}
      {pedido.resolvido ? (
        <View style={{gap:10}}>
          <Text className="p-3 border border-border rounded-lg text-sm text-foreground text-start"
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
                  <Text style={{color:isActive?'white':'gray'}} className={`font-bold text-sm`}>
                    ★
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ) : (
        <View className="gap-2">
          <View className="gap-1">
                <Text className="text-xs font-bold uppercase tracking-widest px-2 text-slate-400 dark:text-zinc-500">
                  Endereço de Entrega / Rota
                </Text>
            <NavegacaoButtons latitude={pedido?.latitude} longitude={pedido?.longitude} nomeDestino="Pedido" />
        </View>
          

          {/* ETAPA 2: Finalizar/Resolver */}
          {pedido.aceite && (<>
          
          {quem=='hd_empresa' &&
              <SelecionarEntregador 
                pedidoId={pedido.id}
                estabelecimentoId={pedido?.estabelecimento.id}
                entregadorIdAtual={pedido?.entregador_id}
                onAtualizado={()=>{}}
              />
          }
            
            <CustomButton
              loading={loading}
              onPress={() => alterarStatusPedido(
                { resolvido: true }, 
                'Pedido marcado como Concluído e Resolvido!',
                'Pedido Concluído!',
                `O seu pedido #${idFormatado} foi marcado como resolvido. Já pode avaliá-lo!`
              )}
              title='Marcar como Resolvido'
            />
          </>
          )}   
        </View>
      )}
    </View>
  );
}