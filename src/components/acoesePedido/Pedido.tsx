import AcoesPedidoCliente from '@/components/acoesePedido/AcoesPedidoCliente'
import { CardEstabelecimento } from '@/components/detalhesEacoes/CardEstabelecimento'
import DetalheItens from '@/components/detalhesEacoes/DetalheItens'
import ItensSemelhantes from '@/components/detalhesEacoes/ItensSemelhantes'
import { PedidoProps } from '@/constants/interfaces'
import { Color } from '@/constants/styles'
import { useAuth } from '@/providers/AuthProvider'; // 👈 Importado para ouvir o papel ativo
import { supabase } from '@/utils/supabase'
import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, ScrollView, View } from 'react-native'
import NavegacaoButtons from '../inicio/outros/NavegacaoButtons'
import InfoUsuario from '../inicio/perfil/InfoUsuario'
import { Text } from '../ui/text'
import AcoesPedidoEmpresa from './AcoesPedidoEmpresa'
import SelecionarEntregador from './SelecionarEntregador'

interface PedidoDatelhe {
  id: string
  tipo: 'cliente' | 'empresa'
}

const PedidoDetalhe = ({ id, tipo }: PedidoDatelhe) => {
  const { papelAtivo } = useAuth() // 👈 Obtém a farda ativa
  const [loading, setLoading] = useState(true)
  const [pedido, setPedido] = useState<PedidoProps>()

  // Verifica se o usuário ativo está em serviço como Estafeta (função 3)
  const isEstafeta = papelAtivo?.funcao === 3

  const carregarPedido = async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('pedidoitens')
        .select(`
          *
        `)
        
      query.eq('pedido', id)

      const { data, error } = await query.order('created_at', { ascending: false })

      if (error) throw error
      console.log('Pedido carregado:', data[0])
      setPedido(data[0] as any)
    } catch (err) {
      router.back()
      Alert.alert('Erro', 'Erro ao buscar pedido')
      console.error('Erro ao carregar pedido:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    carregarPedido()
  }, [id])

  if (loading || !pedido) {
    return (
      <View className="flex-1 items-center justify-center p-5 bg-slate-50 dark:bg-zinc-950">
        <ActivityIndicator size="large" color={Color} />
      </View>
    )
  }

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      <View className="p-5 gap-5">
        
        {/* Card Principal de Detalhes do Item */}
        <DetalheItens SubItem={pedido.subitem} />
            
        {/* Ações baseadas no Tipo de Perfil */}
        {tipo === 'cliente' ? (
          <View className="gap-4">
            <AcoesPedidoCliente pedido={pedido} pedidoId={pedido.id} onAtualizado={carregarPedido} />
            <CardEstabelecimento estabelecimento={pedido.estabelecimento} />
            <ItensSemelhantes tipo={pedido?.subitem.item.tipo === 'produto' ? 'produtos' : 'servicos'} categoria={pedido.subitem?.item.categoria} termo={pedido.subitem?.item?.nome} />
          </View>
        ) : tipo === 'empresa' ? (
          <View className="gap-5">
            {/* Bloco Informativo de Detalhes Adicionais */}
            {pedido?.detalhes && (
              <View className="p-5 border rounded-[30px] bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800">
                <Text className="text-xs font-bold uppercase tracking-widest mb-2 text-slate-400 dark:text-zinc-500">
                  Detalhes deste pedido
                </Text>
                <Text className="text-primary font-medium leading-relaxed">
                  {pedido?.detalhes}
                </Text>
              </View>
            )}
            
            {/* Informações do Comprador/Usuário */}
            <InfoUsuario userId={pedido?.user_id} />

            {/* Componente de Logística e Atribuição de Entregadores */}
            {/* Corrigido: Renderiza o seletor APENAS se NÃO for um Estafeta ativo */}
            {!isEstafeta && (
              <SelecionarEntregador 
                pedidoId={pedido.id}
                estabelecimentoId={pedido?.estabelecimento.id}
                entregadorIdAtual={pedido?.entregador_id}
                onAtualizado={carregarPedido}
              />
            )}
            
            {/* Painel de Rotas e Mapas */}
            <View className="gap-1">
              <Text className="text-xs font-bold uppercase tracking-widest px-2 text-slate-400 dark:text-zinc-500">
                Endereço de Entrega / Rota
              </Text>
              <NavegacaoButtons latitude={pedido?.latitude} longitude={pedido?.longitude} nomeDestino="Pedido" />
            </View>
            
            {/* Painel de Gestão do Pedido */}
            <AcoesPedidoEmpresa pedido={pedido} pedidoId={pedido.id} onAtualizado={carregarPedido} />
          </View>
        ) : null}
             
      </View>
    </ScrollView>
  )
}

export default PedidoDetalhe