import { Text } from '@rn-primitives/label';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, TouchableOpacity, View } from 'react-native';

import { PedidoProps } from '@/constants/interfaces';
import { Color } from '@/constants/styles';
import { useAuth } from '@/providers/AuthProvider'; // Consome o estado de trabalho
import { supabase } from '@/utils/supabase';
import ListaItemItem from '../itens/ListaItemItem';
import Mapa from '../stack/Mapa';


interface Props {
  hd_empresa?: string | null;
  userId?: string | null;
  link?: string;
  quem:'hd_empresa' | 'entregador';
  qtd?:void
}

type TipoFiltro = 'todos' | 'produto' | 'serviço';
type AceiteFiltro = 'todos' | 'aceito' | 'negado' | 'espera';
type ResolvidoFiltro = 'todos' | 'resolvido' | 'nao_resolvido';

export default function ListaPedidosGeral({ hd_empresa , userId, link, quem}: Props) {
  const { user, papelAtivo } = useAuth();

  // O componente é considerado estafeta se tiver o papelAtivo correspondente à função 3
  const isEstafeta = quem ==='entregador';

  // Barreira de segurança: Para o estafeta o user.id basta. Para outros, precisa de hd_empresa ou userId.
  const temFiltroValido =
    isEstafeta ||
    (hd_empresa && hd_empresa.trim() !== '') ||
    (userId && userId.trim() !== '');

  if (!temFiltroValido) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
        <Text className="text-muted-foreground text-sm">
          Nenhum critério de busca (Estabelecimento, Usuário ou Vínculo de Estafeta) foi fornecido.
        </Text>
      </View>
    );
  }

  const [pedidos, setPedidos] = useState<PedidoProps[] | null>([]);
  const [loading, setLoading] = useState(true);

  // Estados dos filtros da UI
  const [filtroTipo, setFiltroTipo] = useState<TipoFiltro>('todos');
  const [filtroAceite, setFiltroAceite] = useState<AceiteFiltro>('todos');
  const [filtroResolvido, setFiltroResolvido] = useState<ResolvidoFiltro>('todos');

  const carregarPedidos = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('pedido')
        .select(`
          id,
          user_id (nome,avatar_url),
          detalhes,
          comentario,
          aceite,
          resolvido,
          created_at,
          estabelecimento (id, nome,empresa(nome, logo_url),codigo_estab),
          codigo_pedido,
          latitude,
          longitude,
          hd_empresa
        `)
        .eq('hd_empresa', hd_empresa);
        
      // LÓGICA DE SELEÇÃO DE FILTRO POR CARGO/PROPS:
      
      if (isEstafeta && user?.id) {
        console.log(isEstafeta, user?.id, 'Lino', hd_empresa)
        query = query.eq('hd_entregador', user.id); 
      }

      const { data, error } = await query.order('created_at', { ascending: false });


      if (error) console.log(error);
      setPedidos(data as any);
      
    } catch (err) {
      console.error('Erro ao carregar lista unificada de pedidos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarPedidos();
  }, [hd_empresa, userId, papelAtivo?.id]); // Recarrega se trocar de farda de trabalho

  // Aplicação dinâmica dos filtros na UI
  const pedidosFiltrados = (pedidos || []).filter((pedido) => {

    // 2. Filtro Aceite
    let passouAceite = true;
    if (isEstafeta) {
      // Para o estafeta, só mostramos por padrão os itens já aceites pelo estabelecimento
      passouAceite = pedido.aceite === true;
    } else {
      if (filtroAceite === 'aceito') passouAceite = pedido.aceite === true;
      else if (filtroAceite === 'negado') passouAceite = pedido.aceite === false;
      else if (filtroAceite === 'espera') passouAceite = pedido.aceite === null || pedido.aceite === undefined;
    }

    // 3. Filtro Resolvido (Disponível para todos os cargos)
    let passouResolvido = true;
    if (filtroResolvido === 'resolvido') passouResolvido = pedido.resolvido === true;
    else if (filtroResolvido === 'nao_resolvido') passouResolvido = pedido.resolvido === false;

    return passouAceite && passouResolvido;
  });

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
        <ActivityIndicator size="large" color={Color} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, padding: 10 }}>
      {/* Componentes Visuais dos Filtros */}
      <View className="gap-y-2 mb-4">
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-x-1">
          <TouchableOpacity onPress={() => setFiltroResolvido('todos')} className={`px-3 py-1.5 px-4 py-2 rounded-xl border flex-row items-center mr-2 ${filtroResolvido === 'todos' ? 'bg-primary border-primary' : 'bg-background border-border'}`}>
            <Text className={`text-xs font-medium ${filtroResolvido === 'todos' ? 'text-primary-foreground' : 'text-muted-foreground'}`}>
              Todas Marcelo
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setFiltroResolvido('nao_resolvido')} className={`px-3 py-1.5 px-4 py-2 rounded-xl border flex-row items-center mr-2 ${filtroResolvido === 'nao_resolvido' ? 'bg-primary border-primary' : 'bg-background border-border'}`}>
            <Text className={`text-xs font-medium ${filtroResolvido === 'nao_resolvido' ? 'text-primary-foreground' : 'text-muted-foreground'}`}>
              Pendentes
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setFiltroResolvido('resolvido')} className={`px-3 py-1.5 px-4 py-2 rounded-xl border flex-row items-center mr-2 ${filtroResolvido === 'resolvido' ? 'bg-primary border-primary' : 'bg-background border-border'}`}>
            <Text className={`text-xs font-medium ${filtroResolvido === 'resolvido' ? 'text-primary-foreground' : 'text-muted-foreground'}`}>
              Resolvidos
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <FlatList
        style={{height:'80%'}}
        data={pedidosFiltrados}
        keyExtractor={(item, index) => index.toString()}
        ListEmptyComponent={
          <View style={{ justifyContent: 'center', alignItems: 'center', height: 200 }} className="border border-dashed border-border rounded-xl p-4">
            <Text className="text-xs text-muted-foreground text-center">
              {isEstafeta 
                ? 'Nenhuma entrega pendente com os filtros selecionados.' 
                : 'Nenhum pedido atende aos filtros selecionados.'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <ListaItemItem item={item} link={link} quem={quem} />
        )}
      />
      
    </View>
  );
}