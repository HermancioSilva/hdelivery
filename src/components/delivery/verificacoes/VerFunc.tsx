import { View, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Color } from '@/constants/styles';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Briefcase,
  ArrowRight,
} from 'lucide-react-native';
import { FuncaoSlug, useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/utils/supabase';
import { useEffect, useState } from 'react';
import TerminarSessão from '../TerminarSessão';

interface FuncaoInfo {
  id: string | number;
  slug: string;
  funcao: string;
}

interface Hd_empresa {
  id: string | number;
  nome: string | null;
}

interface VinculoFuncionario {
  id: string | number;
  hd_empresa: Hd_empresa | null;
  funcao: FuncaoInfo | null;
}

interface FuncionarioRow {
  id: string | number;
  hd_empresa: string | number | null;
  funcao: FuncaoInfo | FuncaoInfo[] | number | null;
}

export default function Verfunc() {
  const { user, ativarModoFuncionario} = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [funcionarios, setFuncionarios] = useState<VinculoFuncionario[]>([]);

  useEffect(() => {
    const buscarVinculosFuncionario = async () => {
      if (!user?.id) {
        setFuncionarios([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('hd_funcionarios')
          .select('id, hd_empresa(id, nome),user_id, funcao(slug, funcao)')
          .eq('user_id', user.id);

        if (error) {
          console.error('Erro ao buscar vínculos de funcionário:', error.message);
          setFuncionarios([]);
          return;
        }

        console.log(data, 'Vínculos de funcionário encontrados');

        setFuncionarios(data as VinculoFuncionario[]);
      } catch (error) {
        console.error('Erro inesperado ao buscar funções do funcionário:', error);
        setFuncionarios([]);
      } finally {
        setIsLoading(false);
      }
    };

    buscarVinculosFuncionario();
  }, [user?.id]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={Color} size="large" />
      </View>
    );
  }

  const irParaFuncionario = async (vinculo: VinculoFuncionario) => {
    console.log(vinculo.hd_empresa?.id,vinculo.funcao?.slug )

    const slugNormalizado = (vinculo.funcao?.slug ?? null) as FuncaoSlug;

    if(!vinculo.hd_empresa?.id || !vinculo.funcao?.funcao) return

    await ativarModoFuncionario({
      id: String(vinculo.id),
      empresa: String(vinculo.hd_empresa?.id),
      funcao: Number(vinculo.funcao?.id ?? 0),
      funcao_nome: vinculo.funcao?.funcao,
      funcao_slug: slugNormalizado,
    });
    
    const rota:any=vinculo.funcao?.slug=='gerente'?'/(logged)/(admin)':'/(logged)/(entregador)'

    router.push({
      pathname: rota,
      params: {
        empresaId: String(vinculo.hd_empresa?.id ?? ''),
        funcaoSlug: vinculo.funcao?.slug ?? '',
      },
    });
  };

  const temVinculoFuncionario = funcionarios.length > 0;

  return (
    <View className="justify-center px-4 py-6">
      {temVinculoFuncionario && (
        <View className="mb-6">
          <View className="mb-3 px-1">
            <Text className="text-lg font-black text-foreground">
              Funções por Empresa
            </Text>
            <Text className="text-xs text-muted-foreground mt-0.5">
              Selecione a empresa e a função para continuar
            </Text>
          </View>

          <FlatList
            data={funcionarios}
            keyExtractor={(item) => String(item.id)}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 12,height: '170', paddingHorizontal: 2 }}
            renderItem={({ item }) => (
              <View className="w-40">
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => irParaFuncionario(item)}
                  className="flex-1"
                >
                  <Card className="flex-1 justify-between border-border/60 p-1">
                    <CardHeader className="pb-2">
                      <View
                        className="w-11 h-11 rounded-2xl items-center justify-center mb-2"
                        style={{ backgroundColor: Color + '15' }}
                      >
                        <Briefcase size={22} color={Color} />
                      </View>
                      <CardTitle className="text-sm font-bold text-foreground" numberOfLines={1}>
                        {item.funcao?.funcao ?? 'Sem função definida'}
                      </CardTitle>
                      <CardDescription className="text-xs text-muted-foreground" numberOfLines={1}>
                        Empresa: {String(item.hd_empresa?.nome ?? 'N/D')}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="pt-0 pb-3 flex-row items-center justify-between">
                      <ArrowRight size={16} color={Color} />
                    </CardContent>
                  </Card>
                </TouchableOpacity>
              </View>
            )}
          />
        </View>
      ) }
    </View>
  );
}