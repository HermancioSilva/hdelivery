import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/utils/supabase';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

const IconeTrabalhoTopo = () => {
  const { papelAtivo, user } = useAuth();
  const router = useRouter();
  const [contador, setContador] = useState(0);

  useEffect(() => {
    // Se não houver papel ativo, ou se faltar o ID do utilizador, não faz nada
    if (!papelAtivo || !user?.id) {
      setContador(0);
      return;
    }

    let canalRealtime = null;

    // --- FUNÇÃO PARA BUSCAR A CONTAGEM INICIAL DO BANCO ---
    const buscarContagemInicial = async () => {
      try {
        let query = supabase
          .from('pedido')
          .select('*', { count: 'exact', head: true });

        if (papelAtivo.funcao === 1 || papelAtivo.funcao === 2) {
          // Gestor/Atendente: busca itens do estabelecimento com aceite === null
          if (papelAtivo.estabelecimento) {
            query = query
              .eq('estabelecimento', papelAtivo.estabelecimento)
              .is('aceite', null);
          } else {
            return;
          }
        } else if (papelAtivo.funcao === 3) {
          // Estafeta: busca itens associados ao entregador com aceite === true e resolvido === false
          query = query
            .eq('entregador_id', user.id)
            .eq('aceite', true)
            .eq('resolvido', false);
        }

        const { count, error } = await query;
        if (error) throw error;
        setContador(count || 0);
      } catch (err) {
        console.error('Erro ao buscar contagem inicial:', err);
      }
    };

    setTimeout(()=>{
      buscarContagemInicial();
    },2000)
    

    // --- CONFIGURAÇÃO DA ESCUTA EM TEMPO REAL (REALTIME) ---
    // Cria filtros específicos para o canal para não sobrecarregar a app com eventos alheios
    let filtroEvento = '';
    if (papelAtivo.funcao === 1 || papelAtivo.funcao === 2) {
      filtroEvento = `estabelecimento=eq.${papelAtivo.estabelecimento}`;
    } else if (papelAtivo.funcao === 3) {
      filtroEvento = `entregador_id=eq.${user.id}`;
    }

    canalRealtime = supabase
      .channel('alteracoes_pedido')
      .on(
        'postgres_changes',
        {
          event: '*', // Escuta inserções, atualizações e eliminações
          schema: 'public',
          table: 'pedido',
          filter: filtroEvento,
        },
        () => {
          // Sempre que houver qualquer alteração que bata no nosso filtro,
          // fazemos um recalculo rápido e seguro direto no banco
          buscarContagemInicial();
        }
      )
      .subscribe();

    // --- LIMPEZA (CLEANUP) ---
    // Desinscreve do canal de tempo real quando o componente desmonta ou o papel é alterado
    return () => {
      if (canalRealtime) {
        supabase.removeChannel(canalRealtime);
      }
    };
  }, [papelAtivo, user?.id]);

  // Se não estiver em serviço, não ocupa espaço nenhum na barra
  if (!papelAtivo) return null;

  // Renderiza o emoji correspondente ao cargo
  const iconeVisual = papelAtivo.funcao === 3 ? '🛵' : '🛍️';

  return (
    <TouchableOpacity
      className="relative p-2 active:opacity-75"
      onPress={() => router.push({ pathname: '/(logged)/(funcionario)' })}
    >
      {/* Ícone Base */}
      <Text style={{ fontSize: 20 }}>{iconeVisual}</Text>

      {/* Badge do Contador com os tokens do teu tema */}
      {contador > 0 && (
        <View className="absolute -top-0.5 -right-0.5 bg-primary min-w-[18px] h-[18px] rounded-full flex-row justify-center items-center px-1 border border-background">
          <Text className="text-[10px] font-black text-white text-center">
            {contador}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default IconeTrabalhoTopo;