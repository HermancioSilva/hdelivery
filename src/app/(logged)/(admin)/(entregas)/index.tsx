import React, { useState } from 'react';
import { View, } from 'react-native';
import { Text } from '@/components/ui/text';
import ListaPedidosGeral from '@/components/detalhesEacoes/PedidosEstabelecimento';
import { useAuth } from '@/providers/AuthProvider';
import { Stack, useLocalSearchParams } from 'expo-router'

interface Entrega {
  id: string;
  codigo: string;
  parceiro: string;
  moradaDestino: string;
  estado: 'Pendente' | 'Em Curso' | 'Concluída' | 'Cancelada';
  entregador: string; 
}

const ESTADOS_FILTRO = ['Todas', 'Pendente', 'Em Curso', 'Concluída', 'Cancelada'] as const;

// Entregadores disponíveis na frota para designação
const ENTREGADORES_DISPONIVEIS = [
  'Por atribuir',
  'António Domingos (Mota)',
  'Mário Manuel (Cupapata)',
  'Carlos Silva (Van)',
];

export default function AtribuicaoEntregasScreen() {
  const { papelAtivo, loadingContexto } = useAuth();
  // Lista inicial simulando pedidos que os parceiros enviaram para o sistema
  const [entregas, setEntregas] = useState<Entrega[]>([
    { id: '1', codigo: 'PED-1001', parceiro: 'Supermercado Kero', moradaDestino: 'Talatona, Luanda', estado: 'Em Curso', entregador: 'António Domingos (Mota)' },
    { id: '2', codigo: 'PED-1002', parceiro: 'Restaurante Luanda', moradaDestino: 'Mutamba, Luanda', estado: 'Pendente', entregador: 'Por atribuir' },
    { id: '3', codigo: 'PED-1003', parceiro: 'Farmácia Global', moradaDestino: 'Maianga, Luanda', estado: 'Pendente', entregador: 'Por atribuir' },
    { id: '4', codigo: 'PED-1004', parceiro: 'Loja de Eletrónicos', moradaDestino: 'Kilamba, Luanda', estado: 'Concluída', entregador: 'Mário Manuel (Cupapata)' },
  ]);
  const hd_empresa = papelAtivo?.empresa || null;

  const [filtroAtivo, setFiltroAtivo] = useState<string>('Todas');


  const entregasFiltradas = filtroAtivo === 'Todas' 
    ? entregas 
    : entregas.filter(e => e.estado === filtroAtivo);


  return (
    <View className="flex-1 px-4 pt-4">
      <Stack.Screen options={{title:'Entregas'}} />
      
      {/* Cabeçalho */}
      <View className="mb-4">
        <Text className="text-2xl font-black text-foreground">
          Entregas
        </Text>
        <Text className="text-xs text-muted-foreground mt-1">
          {entregasFiltradas.length} pedidos submetidos por parceiros
        </Text>
      </View>

      {/* Lista de Entregas em FlatList de 2 Colunas */}
      <ListaPedidosGeral quem='hd_empresa' hd_empresa={hd_empresa} link='/(logged)/(admin)/(entregas)/detalheEntrega' />

    </View>
  );
}