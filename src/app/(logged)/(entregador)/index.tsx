import React, { useEffect, useState } from 'react';
import { View, FlatList, TouchableOpacity, ScrollView } from 'react-native';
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

export default function AtribuicaoEntregasScreen() {
  const { papelAtivo, user} = useAuth();
  const {empresaId}=useLocalSearchParams()

  const hd_empresa =papelAtivo?.empresa? papelAtivo?.empresa : empresaId?.toString();


  useEffect(()=>{
    console.log(hd_empresa)
  },[])
  


  return (
    <View className="flex-1 px-4 pt-4">
      <Stack.Screen options={{title:'Entregas'}} />
      
      {/* Cabeçalho */}
      <View className="mb-4">
        <Text className="text-2xl font-black text-foreground">
          Entregas
        </Text>
      </View>

      {/* Lista de Entregas em FlatList de 2 Colunas */}
      <ListaPedidosGeral quem='entregador' hd_empresa={hd_empresa} link='/(logged)/(entregador)/detalheEntrega' />

    </View>
  );
}