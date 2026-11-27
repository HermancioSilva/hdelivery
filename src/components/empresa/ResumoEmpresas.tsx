import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View, useColorScheme } from 'react-native';

import { Text } from '@/components/ui/text';
import { Color } from '@/constants/styles';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/utils/supabase';

export default function ResumoEmpresas() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const colors = {
    card: isDark ? '#1f2937' : '#ffffff',
    border: isDark ? '#374151' : '#e5e7eb',
    text: isDark ? '#9ca3af' : '#4b5563',
  };

  const { user } = useAuth();
  const [registradas, setRegistradas] = useState(0);
  const [autorizadas, setAutorizadas] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function obterContagens() {
      if (!user?.id) return;

      try {
        setLoading(true);

        // 1. Conta quantas empresas o utilizador já registou
        const { count: countRegistradas, error: errorReg } = await supabase
          .from('empresa')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        if (errorReg) throw errorReg;
        setRegistradas(countRegistradas || 0);

        // 2. Busca o limite de empresas autorizadas para este utilizador
        const { data: dataAut, error: errorAut } = await supabase
          .from('autorizacao_empresa')
          .select('qtd')
          .eq('user_id', user.id)
          .maybeSingle();

        if (errorAut) throw errorAut;
        setAutorizadas(dataAut?.qtd || 0);

      } catch (err) {
        console.error('Erro ao buscar resumo de empresas:', err);
      } finally {
        setLoading(false);
      }
    }

    obterContagens();
  }, [user?.id]);

  if (loading) {
    return (
      <View className="py-6 items-center justify-center">
        <ActivityIndicator color={Color} />
      </View>
    );
  }

  return (
    <View 
      className="flex-row gap-x-4 p-5 rounded-[30px] border mb-4"
      style={{ backgroundColor: colors.card, borderColor: colors.border }}
    >
      {/* Bloco 1: Registadas */}
      <View className="flex-1 flex-row items-center gap-x-3">
        <View className="w-10 h-10 rounded-full items-center justify-center bg-zinc-100 dark:bg-zinc-800">
          <Ionicons name="business-outline" size={20} color={Color} />
        </View>
        <View>
          <Text className="text-2xl font-black" style={{ color: Color }}>
            {registradas}
          </Text>
          <Text className="text-[10px] font-bold uppercase tracking-wider" style={{ color: colors.text }}>
            Registadas
          </Text>
        </View>
      </View>

      {/* Linha Divisória Vertical Interna */}
      <View className="w-[1px] h-10 bg-zinc-200 dark:bg-zinc-700 align-self-center" />

      {/* Bloco 2: Autorizadas */}
      <View className="flex-1 flex-row items-center gap-x-3 pl-2">
        <View className="w-10 h-10 rounded-full items-center justify-center bg-zinc-100 dark:bg-zinc-800">
          <Ionicons name="shield-checkmark-outline" size={20} color="#10b981" />
        </View>
        <View>
          <Text className="text-2xl font-black text-emerald-500">
            {autorizadas}
          </Text>
          <Text className="text-[10px] font-bold uppercase tracking-wider" style={{ color: colors.text }}>
            Autorizadas
          </Text>
        </View>
      </View>
    </View>
  );
}