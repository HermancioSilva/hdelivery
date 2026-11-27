import Imagem from '@/components/inicio/outros/Imagem';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Color } from '@/constants/styles';
import { supabase } from '@/utils/supabase';
import Feather from '@expo/vector-icons/Feather';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, TouchableOpacity, View } from 'react-native';

interface FuncionarioAgrupado {
  id: string; // user_id do funcionário
  nome: string;
  avatar_url: string;
  estabelecimento_id: string | null;
  funcoes: { id: string; funcao: string; slug: string }[];
}

interface VincularFuncionariosProps {
  estabelecimentoId: string;
  empresaId: string;
}

export function VincularFuncionarios({ estabelecimentoId, empresaId }: VincularFuncionariosProps) {
  const [funcionariosEmpresa, setFuncionariosEmpresa] = useState<FuncionarioAgrupado[]>([]);
  const [loading, setLoading] = useState(true);

  const carregarFuncionarios = async () => {
    if (!empresaId) return setLoading(false);

    try {
      // Busca todos os funcionários pertencentes à empresa
      const { data, error } = await supabase
        .from('funcionarios')
        .select('id, estabelecimento, funcao(slug, funcao), funcionario(user_id, nome, avatar_url)')
        .eq('empresa', empresaId);

      if (error) throw error;

      if (data) {
        const agrupado = data.reduce<Record<string, FuncionarioAgrupado>>((acc, item) => {
          const perf = item.funcionario as any;
          const funcRelacionada = item.funcao as any;
          
          if (!perf || !perf.user_id) return acc;

          const userId = perf.user_id;

          // Se o funcionário já existe no acumulador, damos prioridade para manter o vínculo do estabelecimento ativo
          if (acc[userId]) {
            if (item.estabelecimento && String(item.estabelecimento) === String(estabelecimentoId)) {
              acc[userId].estabelecimento_id = item.estabelecimento;
            }
          } else {
            acc[userId] = { 
              id: userId, 
              nome: perf.nome || 'Sem Nome', 
              avatar_url: perf.avatar_url || '', 
              estabelecimento_id: item.estabelecimento,
              funcoes: [] 
            };
          }

          if (!acc[userId].funcoes.some(f => f.id === item.id)) {
            acc[userId].funcoes.push({ 
              id: item.id, 
              funcao: funcRelacionada?.funcao || 'Sem Função', 
              slug: funcRelacionada?.slug || '' 
            });
          }

          return acc;
        }, {});

        setFuncionariosEmpresa(Object.values(agrupado));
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
    if (!empresaId) return;

    const canal = supabase
      .channel(`realtime:vinculos_funcionarios_${empresaId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'funcionarios', filter: `empresa=eq.${empresaId}` }, carregarFuncionarios)
      .subscribe();

    return () => { supabase.removeChannel(canal); };
  }, [empresaId, estabelecimentoId]);

  const handleAlocarFuncionario = async (funcionarioUserId: string, nome: string) => {
    setLoading(true);
    try {
      // Atualiza todas as linhas de funções associadas a este funcionário na empresa
      const { error } = await supabase
        .from('funcionarios')
        .update({ estabelecimento: estabelecimentoId })
        .eq('empresa', empresaId)
        .eq('funcionario', funcionarioUserId);

      if (error) throw error;
      
      Alert.alert('Sucesso', `${nome} foi alocado a este estabelecimento.`);
      await carregarFuncionarios();
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível alocar o funcionário.');
      setLoading(false);
    }
  };

  const handleDesvincularFuncionario = (funcionarioUserId: string, nome: string) => {
    Alert.alert(
      'Remover do Estabelecimento', 
      `Desejas retirar ${nome} deste estabelecimento? Ele continuará registado na empresa.`, 
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const { error } = await supabase
                .from('funcionarios')
                .update({ estabelecimento: null })
                .eq('empresa', empresaId)
                .eq('funcionario', funcionarioUserId);

              if (error) throw error;
              
              await carregarFuncionarios();
            } catch (error) {
              console.error(error);
              Alert.alert('Erro', 'Não foi possível desvincular.');
              setLoading(false);
            }
          },
        },
      ]
    );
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

  // Filtros de exibição da UI comparando como String simples para evitar discrepâncias (ex: string vs number)
  const ativosNoEstabelecimento = funcionariosEmpresa.filter(
    f => f.estabelecimento_id && String(f.estabelecimento_id) === String(estabelecimentoId)
  );
  
  const disponiveisNaEmpresa = funcionariosEmpresa.filter(
    f => !f.estabelecimento_id || String(f.estabelecimento_id) !== String(estabelecimentoId)
  );

  if (loading) {
    return (
      <View className="py-8 justify-center items-center">
        <ActivityIndicator color="#0056ff" size="small" />
        <Text className="text-xs text-muted-foreground mt-2">A atualizar listas de equipa...</Text>
      </View>
    );
  }

  return (
    <View className="gap-5 p-1">
      
      {/* ================= SECÇÃO 1: DISPONÍVEIS PARA VINCULAR ================= */}
      <View className="gap-2">
        <View className="flex-row justify-between items-center px-1">
          <View>
            <Text className="font-bold text-base text-white">Vincular à Filial / Local</Text>
            <Text className="text-xs text-muted-foreground">Funcionários disponíveis na empresa</Text>
          </View>
          <TouchableOpacity onPress={carregarFuncionarios} className="p-2 bg-muted rounded-full active:scale-95">
            <Feather name="refresh-cw" size={12} className="text-foreground" />
          </TouchableOpacity>
        </View>

        {disponiveisNaEmpresa.length === 0 ? (
          <View className="border border-dashed border-border rounded-xl p-4 items-center justify-center bg-muted/5">
            <Text className="text-xs text-muted-foreground text-center">Todos os funcionários já estão vinculados.</Text>
          </View>
        ) : (
          <ScrollView className="max-h-[220px]" showsVerticalScrollIndicator={false}>
            <View className="gap-2 pr-1">
              {disponiveisNaEmpresa.map((func) => (
                <View key={`disp-${func.id}`} className="bg-muted/20 border border-border/40 rounded-xl p-3 flex-row items-center justify-between">
                  <View className="flex-row items-center gap-3 flex-1 mr-2">
                    <View className="w-9 h-9 rounded-full bg-border justify-center items-center overflow-hidden">
                      {func.avatar_url ? (
                        <Imagem w={36} y={36} r={36} c={Color} url={func.avatar_url} />
                      ) : (
                        <Text className="text-[11px] font-bold text-muted-foreground">{obterIniciais(func.nome)}</Text>
                      )}
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-white" numberOfLines={1}>{func.nome}</Text>
                      <View className="flex-row flex-wrap gap-1 mt-0.5">
                        {func.funcoes.map(f => (
                          <Text key={f.id} className="text-[9px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md capitalize">{f.funcao}</Text>
                        ))}
                      </View>
                    </View>
                  </View>
                  <Button size="sm" variant="secondary" className="h-8 px-3 rounded-lg flex-row items-center gap-1" onPress={() => handleAlocarFuncionario(func.id, func.nome)}>
                    <Feather name="plus" size={12} />
                    <Text className="text-xs">Trazer</Text>
                  </Button>
                </View>
              ))}
            </View>
          </ScrollView>
        )}
      </View>

      {/* ================= SECÇÃO 2: ATIVOS NESTE ESTABELECIMENTO ================= */}
      <View className="gap-2 border-t border-border/20 pt-4">
        <View className="px-1">
          <Text className="font-bold text-base text-white">Equipa Activa no Local</Text>
          <Text className="text-xs text-muted-foreground">
            {`${ativosNoEstabelecimento.length} ${ativosNoEstabelecimento.length === 1 ? 'colaborador a funcionar aqui' : 'colaboradores a funcionar aqui'}`}
          </Text>
        </View>

        {ativosNoEstabelecimento.length === 0 ? (
          <View className="border border-dashed border-border rounded-xl p-6 items-center justify-center bg-muted/10">
            <Feather name="users" size={20} className="text-muted-foreground mb-1" />
            <Text className="text-xs text-muted-foreground text-center">Nenhum funcionário alocado a este estabelecimento ainda.</Text>
          </View>
        ) : (
          <ScrollView className="max-h-[250px]" showsVerticalScrollIndicator={false}>
            <View className="gap-2 pr-1">
              {ativosNoEstabelecimento.map((func) => (
                <View key={`ativ-${func.id}`} className="bg-muted/40 border border-border/60 rounded-xl p-3 gap-2.5">
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-3 flex-1 mr-2">
                      <View className="w-10 h-10 rounded-full bg-border justify-center items-center overflow-hidden">
                        {func.avatar_url ? (
                          <Imagem w={40} y={40} r={40} c={Color} url={func.avatar_url} />
                        ) : (
                          <Text className="text-xs font-bold text-muted-foreground">{obterIniciais(func.nome)}</Text>
                        )}
                      </View>
                      <View className="flex-1">
                        <Text className="text-sm font-semibold text-white">{func.nome}</Text>
                        <Text className="text-[10px] text-muted-foreground">ID: {func.id}</Text>
                      </View>
                    </View>
                    <Button size="sm" variant="destructive" className="h-8 px-2.5 rounded-lg flex-row items-center gap-1" onPress={() => handleDesvincularFuncionario(func.id, func.nome)}>
                      <Feather name="user-x" size={12} color="white" />
                      <Text className="text-xs">Remover</Text>
                    </Button>
                  </View>

                  {/* Badges de Funções */}
                  <View className="flex-row flex-wrap gap-2 pt-1.5 border-t border-border/10">
                    {func.funcoes.map((fun) => (
                      <View key={`fun-${func.id}-${fun.id}`} className={`pl-2.5 pr-2.5 py-0.5 rounded-full ${obterEstiloBadge(fun.slug)}`}>
                        <Text className="text-[11px] font-bold capitalize">{fun.funcao}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        )}
      </View>

    </View>
  );
}