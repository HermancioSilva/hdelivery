import { View, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Color } from '@/constants/styles';
import { Building2 } from 'lucide-react-native';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/utils/supabase';
import { useEffect, useState, useCallback } from 'react';
import { verificaAutorizacao } from '@/constants/funcoes';
import CriarEntregadora from '../empresa/Criar';

export default function VerEmp() {
  const { user, atualizarPapelAtivo } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [empresaId, setEmpresaId] = useState('');

  const checkAccess = useCallback(async () => {
    if (!user?.id) {
      setIsAuthorized(false);
      setEmpresaId('');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const autorizado: boolean = await verificaAutorizacao({ id: user.id });
      setIsAuthorized(Boolean(autorizado));

      if (autorizado) {

        const { data: empresaData, error } = await supabase
          .from('hd_empresa')
          .select('id')
          .eq('user_id', user.id)
          .limit(1)
          .maybeSingle();


          console.log(empresaData, user?.id, 'empresaData, error');

        if (error) {
          console.error('Erro ao buscar empresa do proprietário:', error.message);
        }

        setEmpresaId(empresaData?.id ? String(empresaData.id) : '');
      } else {
        setEmpresaId('');
      }
    } catch (error) {
      console.error('Erro inesperado ao verificar autorização:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    checkAccess();
  }, [checkAccess]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={Color} size="large" />
      </View>
    );
  }

  const irParaEmpresa = async () => {
    await atualizarPapelAtivo({
      id: user?.id ?? '',
      empresa: empresaId,
      funcao: 1,
      funcao_nome: 'Administrador',
      funcao_slug: 'admin',
    });

    router.replace('/(logged)/(admin)');
  };

  return (
    <View className="justify-center items-center px-4 py-6">
      {isAuthorized && empresaId ? (
        <View className="mb-6 items-center">
          <TouchableOpacity
            onPress={irParaEmpresa}
            activeOpacity={0.8}
            className="w-full flex-row items-center justify-center rounded-2xl py-5 px-6"
            style={{ backgroundColor: Color }}
          >
            <Building2 size={20} color="#ffffff" />
            <Text className="text-white font-bold text-base ml-2">
              Ir para Empresa
            </Text>
          </TouchableOpacity>
        </View>
      ) : isAuthorized && !empresaId ? (
        <CriarEntregadora concluir={checkAccess} />
      ) : null}
    </View>
  );
}