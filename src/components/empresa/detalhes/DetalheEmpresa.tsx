import EditarEmpresa from '@/app/(logged)/(empresa)/EditarEmpresa';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { EmpresaDados } from '@/constants/interfaces';
import { Color } from '@/constants/styles';
import { supabase } from '@/utils/supabase';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import Contactos from './Contactos';
import DescricaoEmpresa from './DescricaoEmpresa';
import Vitrine from './Vitrine';

async function fetchEmpresa(id: string): Promise<EmpresaDados> {
  const { data, error } = await supabase
    .from('empresa')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data as EmpresaDados;
}

export default function DetalheEmpresa({ id, editar }: { id: string; editar: boolean }) {
  const queryClient = useQueryClient();

  // 1. TanStack Query para busca inicial e cache
  const {
    data: empresa,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['empresa', id],
    queryFn: () => fetchEmpresa(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5, // Mantém fresco no cache por 5 minutos
  });

  // 2. Inscrição Realtime atualizando o cache diretamente
  useEffect(() => {
    if (!id) return;

    const canalEmpresa = supabase
      .channel(`empresa_detalhe_${id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'empresa',
          filter: `id=eq.${id}`,
        },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            queryClient.setQueryData(['empresa', id], null);
          } else {
            // Atualiza o cache do TanStack Query em tempo real
            queryClient.setQueryData(['empresa', id], payload.new as EmpresaDados);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canalEmpresa);
    };
  }, [id, queryClient]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center py-10">
        <ActivityIndicator color={Color} size="large" />
      </View>
    );
  }

  if (isError || !empresa) {
    return (
      <View className="flex-1 items-center justify-center py-10 px-6">
        <Text className="text-center opacity-50 font-bold text-white">
          Empresa não encontrada ou dados indisponíveis.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ gap: 10 }}>
      <Vitrine empresa={empresa} />
      <DescricaoEmpresa empresa={empresa} />
      {/* <ItemsEmpresa id={empresa.id} /> */}
      <Contactos id={empresa.id} />
      {editar && (
        <View style={{ paddingVertical: 20 }}>
          <Separator />
          <EditarEmpresa empresa={empresa} />
        </View>
      )}
    </View>
  );
}