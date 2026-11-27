import Imagem from '@/components/inicio/outros/Imagem';
import { Text } from '@/components/ui/text';
import { Color } from '@/constants/styles';
import { supabase } from '@/utils/supabase';
import Feather from '@expo/vector-icons/Feather';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, TouchableOpacity, View } from 'react-native';

interface FuncionarioAgrupado {
  id: string;
  nome: string;
  avatar_url: string; // Corrigido o typo de avartar_url para avatar_url
  funcoes: { id: string; funcao: string; slug: string }[];
}

export function GerenciarFuncionarios({ id }: { id: string }) {
  const [funcionarios, setFuncionarios] = useState<FuncionarioAgrupado[]>([]);
  const [loading, setLoading] = useState(true);

  const carregarFuncionarios = async () => {
    if (!id) return setLoading(false);

    try {
      const { data, error } = await supabase
        .from('funcionarios')
        .select('id, funcao(slug, funcao), funcionario(user_id, nome, avatar_url)')
        .eq('empresa', id);

      if (error) throw error;

      if (data) {
        const agrupado = data.reduce<Record<string, FuncionarioAgrupado>>((acc, item) => {
          const perf = item.funcionario as any;
          const funcRelacionada = item.funcao as any;
          
          if (!perf) return acc;

          if (!acc[perf.user_id]) {
            acc[perf.user_id] = { 
              id: perf.user_id, 
              nome: perf.nome || 'Sem Nome', 
              avatar_url: perf.avatar_url || '', // Mapeado corretamente o avatar vindo do banco
              funcoes: [] 
            };
          }

          if (!acc[perf.user_id].funcoes.some(f => f.id === item.id)) {
            acc[perf.user_id].funcoes.push({ 
              id: item.id, 
              funcao: funcRelacionada?.funcao || 'Sem Função', 
              slug: funcRelacionada?.slug || '' 
            });
          }

          return acc;
        }, {});

        setFuncionarios(Object.values(agrupado));
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível carregar os funcionários.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarFuncionarios();
    if (!id) return;

    const canal = supabase
      .channel(`realtime:funcionarios_${id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'funcionarios', filter: `empresa=eq.${id}` }, carregarFuncionarios)
      .subscribe();

    return () => { supabase.removeChannel(canal); };
  }, [id]);

  const handleEliminarFuncao = (registoId: string, nome: string, funcao: string) => {
    Alert.alert('Remover Função', `Remover a função de "${funcao}" de ${nome}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('funcionarios').delete().eq('id', registoId);
          if (error) return Alert.alert('Erro', 'Não foi possível remover.');
          carregarFuncionarios();
        },
      },
    ]);
  };

  const obterEstiloBadge = (slug: string) => {
    const estilos: Record<string, string> = {
      gerente: 'bg-destructive/20 text-destructive',
      atendente: 'bg-primary/20 text-primary',
      entregador: 'bg-amber-500/20 text-amber-500',
    };
    return estilos[slug?.toLowerCase()] || 'bg-muted text-muted-foreground';
  };

  const obterIniciais = (nome: string) => {
    const partes = nome?.trim().split(' ') || [];
    if (partes.length < 1) return 'FX';
    return partes.length > 1 
      ? `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase() 
      : partes[0].substring(0, 2).toUpperCase();
  };

  if (loading) {
    return (
      <View className="py-8 justify-center items-center">
        <ActivityIndicator color="#0056ff" size="small" />
        <Text className="text-xs text-muted-foreground mt-2">A atualizar equipa...</Text>
      </View>
    );
  }

  return (
    <View className="gap-3 mt-4">
      {/* Cabeçalho */}
      <View className="flex-row justify-between items-center px-1">
        <View>
          <Text className="font-bold text-base text-white">Equipa do Estabelecimento</Text>
          <Text className="text-xs text-muted-foreground">
            {`${funcionarios.length} ${funcionarios.length === 1 ? 'colaborador listado' : 'colaboradores listados'}`}
          </Text>
        </View>
        <TouchableOpacity onPress={carregarFuncionarios} className="p-2 bg-muted rounded-full active:scale-95">
          <Feather name="refresh-cw" size={14} className="text-foreground" />
        </TouchableOpacity>
      </View>

      {/* Lista ou Estado Vazio */}
      {funcionarios.length === 0 ? (
        <View className="border border-dashed border-border rounded-xl p-6 items-center justify-center bg-muted/10">
          <Feather name="users" size={24} className="text-muted-foreground mb-2" />
          <Text className="text-sm text-muted-foreground text-center">Nenhum funcionário vinculado.</Text>
        </View>
      ) : (
        <ScrollView className="max-h-[350px]" showsVerticalScrollIndicator={false}>
          <View className="gap-2 pr-1">
            {funcionarios.map((func) => (
              <View key={func.id} className="bg-muted/30 border border-border/40 rounded-xl p-3 gap-3">
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-full bg-border justify-center items-center overflow-hidden">
                    {/* Validação inteligente: Se houver imagem exibe o componente Imagem, senão exibe as iniciais em texto */}
                    {func.avatar_url ? (
                      <Imagem w={40} y={40} r={40} c={Color} url={func.avatar_url} />
                    ) : (
                      <Text className="text-xs font-bold text-muted-foreground">{obterIniciais(func.nome)}</Text>
                    )}
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-semibold">{func.nome}</Text>
                    <Text className="text-[10px] text-muted-foreground">ID: {func.id}</Text>
                  </View>
                </View>

                {/* Badges */}
                <View className="flex-row flex-wrap gap-2 pt-1 border-t border-border/20">
                  {func.funcoes.map((fun) => (
                    <View key={`${func.id}-${fun.id}`} className={`flex-row items-center gap-1.5 pl-2.5 pr-1 py-1 rounded-full ${obterEstiloBadge(fun.slug)}`}>
                      <Text className="text-xs font-bold capitalize">{fun.funcao}</Text>
                      <TouchableOpacity onPress={() => handleEliminarFuncao(fun.id, func.nome, fun.funcao)} className="p-1 rounded-full bg-background/40">
                        <Feather name="x" size={10} className="text-foreground" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}