import { Color } from '@/constants/styles';
import { supabase } from '@/utils/supabase';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, TouchableOpacity, View } from 'react-native';
import { sendPushNotification } from '../inicio/topo/notificacao';
import { Text } from '../ui/text';

interface SelecionarEntregadorProps {
  pedidoId: string;
  estabelecimentoId: string | undefined;
  entregadorIdAtual: string | null | undefined;
  onAtualizado: () => void;
}

export default function SelecionarEntregador({
  pedidoId,
  estabelecimentoId,
  entregadorIdAtual,
  onAtualizado,
}: SelecionarEntregadorProps) {
  const [loading, setLoading] = useState(true);
  const [entregadores, setEntregadores] = useState<any[]>([]);
  const [entregadorSelecionado, setEntregadorSelecionado] = useState<any>(null);

  const carregarDados = async () => {
    if (!estabelecimentoId) return setLoading(false);
    setLoading(true);

    try {
      // 1. Busca sempre todos os entregadores da empresa
      const { data } = await supabase
        .from('funcionarios')
        .select('funcionario (user_id, nome, numero)')
        .eq('estabelecimento', estabelecimentoId)
        .eq('funcao', 3);

      setEntregadores(data || []);

      // 2. Se houver um entregador no pedido, carrega os dados dele para destaque
      if (entregadorIdAtual) {
        const { data: func } = await supabase
          .from('funcionario')
          .select('nome, numero')
          .eq('user_id', entregadorIdAtual)
          .maybeSingle();
        setEntregadorSelecionado(func);
      } else {
        setEntregadorSelecionado(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const vincularEntregador = async (userId: string | null) => {
    try {
      const { error } = await supabase
        .from('pedido')
        .update({ entregador_id: userId })
        .eq('id', pedidoId);

      if (!error) {
        Alert.alert('Sucesso', userId ? 'Entregador atualizado!' : 'Entregador removido!');
        onAtualizado();

        const {data, error}=await supabase.from('profiles')
        .select('expo_push_token')
        .eq('user_id',userId)
        .maybeSingle()
        if (error) {
          console.log(error)
        } else {
          let usuario=userId? userId:''
          await sendPushNotification({expoPushToken:data?.expo_push_token,tipo:'pedido',is_funcionario:true,receptor:usuario, titulo:'Recebeu uma nova Entrega',mensagem:'Mais um pedido a ser levado!' })
        }
      }

    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    carregarDados();
  }, [estabelecimentoId, entregadorIdAtual]);

  if (loading) {
    return (
      <View className="p-6 items-center justify-center bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-[30px]">
        <ActivityIndicator size="small" color={Color} />
      </View>
    );
  }

  return (
    <View className="p-5 border border-gray-100 rounded-[20px] gap-4">
      <View className="flex-row items-center justify-between px-1">
        <View>
          <Text className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-zinc-500">
            Logística de Entrega
          </Text>
          <Text className="text-lg font-black" style={{ color: Color }}>
            Gerir Entregador
          </Text>
        </View>
        <Ionicons name="bicycle" size={22} color={entregadorIdAtual ? "#10B981" : "#a1a1aa"} />
      </View>

      {/* Bloco de Destaque: Mostra o entregador atual do pedido, se houver */}
      {entregadorIdAtual && entregadorSelecionado && (
        <View className="flex-row items-center justify-between p-4 rounded-[20px] bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30">
          <View className="flex-row items-center flex-1 gap-3">
            <View className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/50 items-center justify-center">
              <Ionicons name="person" size={20} className="text-emerald-600 dark:text-emerald-400" />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Atual do Pedido</Text>
              <Text className="text-base font-black text-slate-900 dark:text-zinc-100">{entregadorSelecionado.nome}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => vincularEntregador(null)} className="px-3 py-1.5 rounded-full bg-red-50 dark:bg-red-950/40">
            <Text className="text-xs font-bold text-red-500 dark:text-red-400">Remover</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Lista de Seleção/Troca Rápida: Fica sempre visível para permitir a atualização direta */}
      <View className="gap-2">
        <Text className="text-xs font-bold text-slate-400 dark:text-zinc-500 px-1">
          {entregadorIdAtual ? 'Substituir por outro disponível:' : 'Selecionar entregador disponível:'}
        </Text>
        
        {entregadores.length === 0 ? (
          <Text className="text-sm text-center py-4 text-slate-400 dark:text-zinc-500">
            Nenhum entregador cadastrado na empresa.
          </Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
            {entregadores.map((item) => {
              const dados = item.funcionario;
              if (!dados) return null;

              // Verifica se este item da lista já é o entregador atual do pedido
              const isAtual = dados.user_id === entregadorIdAtual;

              return (
                <TouchableOpacity
                  key={dados.user_id}
                  disabled={isAtual} // Desativa o clique apenas se ele já for o dono do pedido
                  onPress={() => vincularEntregador(dados.user_id)}
                  className={`flex-row items-center p-3 rounded-[20px] border gap-2.5 w-[210px] ${
                    isAtual 
                      ? 'border-emerald-300 bg-emerald-50/50 opacity-60' 
                      : 'border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950'
                  }`}
                >
                  <View className="w-10 h-10 rounded-full bg-slate-200 dark:bg-zinc-800 items-center justify-center">
                    <Ionicons name="person" size={16} className="text-slate-500 dark:text-zinc-400" />
                  </View>
                  <View className="flex-1">
                    <Text numberOfLines={1} className="text-sm font-black text-slate-900 dark:text-zinc-100">{dados.nome}</Text>
                    <Text className={`text-[11px] font-bold ${isAtual ? 'text-emerald-600' : 'text-primary'}`}>
                      {isAtual ? 'Selecionado' : 'Atualizar Rota'}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}
      </View>
    </View>
  );
}