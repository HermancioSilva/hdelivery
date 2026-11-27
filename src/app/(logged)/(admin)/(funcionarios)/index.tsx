import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Text } from '@/components/ui/text';
import { Color2 as Color } from '@/constants/styles';
import { supabase } from '@/utils/supabase';
import { useAuth } from '@/providers/AuthProvider';
import BuscarUsuarioPorTelefone, { ProfileData } from '@/components/inicio/outros/BuscarUsuarioPorTelefone';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Plus,
  Shield,
  Truck,
  Trash2,
} from 'lucide-react-native';

interface FuncaoHD {
  id: number;
  slug: string;
  funcao: string;
  hd: boolean;
}

interface ViaturaOpcao {
  id: number | 'none';
  label: string;
}

interface FuncionarioItem {
  id: number | string;
  hd_empresa: number;
  user_id: string;
  funcao: number;
  funcao_nome: string;
  funcao_slug?: string;
  nome: string;
  viaturaAtribuida: string;
  viatura: number | null;
}

interface FuncionariosScreenProps {
  empresaId?: number | string;
}

export default function FuncionariosScreen({ empresaId }: FuncionariosScreenProps) {
  const { papelAtivo, loadingContexto } = useAuth();

  const activeEmpresaId = useMemo<number | null>(() => {
    const rawId = empresaId ?? papelAtivo?.empresa ?? null;
    if (!rawId) return null;
    const parsed = Number(rawId);
    return Number.isNaN(parsed) ? null : parsed;
  }, [empresaId, papelAtivo?.empresa]);

  const podeGerir = useMemo<boolean>(() => {
    if (!activeEmpresaId) return false;
    return papelAtivo?.funcao_slug === 'admin' || papelAtivo?.funcao_slug === 'gerente';
  }, [activeEmpresaId, papelAtivo?.funcao_slug]);

  const [funcoesHD, setFuncoesHD] = useState<FuncaoHD[]>([]);
  const [viaturasDisponiveis, setViaturasDisponiveis] = useState<ViaturaOpcao[]>([
    { id: 'none', label: 'Nenhuma' },
  ]);
  const [funcionarios, setFuncionarios] = useState<FuncionarioItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [salvando, setSalvando] = useState<boolean>(false);

  // Estados para o Modal de Adicionar
  const [modalAdicionarAberto, setModalAdicionarAberto] = useState(false);
  const [usuarioEncontrado, setUsuarioEncontrado] = useState<ProfileData | null>(null);
  const [novaFuncaoId, setNovaFuncaoId] = useState<number | null>(null);
  const [novaViatura, setNovaViatura] = useState('Nenhuma');

  // Estados para o Modal de Editar/Eliminar item selecionado
  const [funcionarioSelecionado, setFuncionarioSelecionado] = useState<FuncionarioItem | null>(null);
  const [modalDetalhesAberto, setModalDetalhesAberto] = useState(false);

  // Estados temporários para edição
  const [editFuncaoId, setEditFuncaoId] = useState<number | null>(null);
  const [editViatura, setEditViatura] = useState('Nenhuma');

  const carregarFuncoesHD = useCallback(async (): Promise<FuncaoHD[]> => {
    const { data, error } = await supabase
      .from('funcoes')
      .select('id, slug, funcao, hd')
      .eq('hd', true)
      .order('id', { ascending: true });

    if (error) {
      console.error('Erro ao carregar funcoes (hd=true):', error.message);
      return [];
    }

    const lista = data ?? [];
    setFuncoesHD(lista);
    if (lista.length > 0) {
      const entregador = lista.find((f) => f.slug === 'entregador') ?? lista[0];
      setNovaFuncaoId((atual) => atual ?? entregador.id);
    }
    return lista;
  }, []);

  const carregarViaturas = useCallback(async (empId: number | null): Promise<ViaturaOpcao[]> => {
    if (!empId) {
      const base: ViaturaOpcao[] = [{ id: 'none', label: 'Nenhuma' }];
      setViaturasDisponiveis(base);
      return base;
    }

    const { data, error } = await supabase
      .from('hd_frota')
      .select('id, matricula, tipo_transporte')
      .eq('hd_empresa', empId)
      .order('id', { ascending: false });

    if (error) {
      console.error('Erro ao carregar hd_frota:', error.message);
      const base: ViaturaOpcao[] = [{ id: 'none', label: 'Nenhuma' }];
      setViaturasDisponiveis(base);
      return base;
    }

    const opcoes: ViaturaOpcao[] = [
      { id: 'none', label: 'Nenhuma' },
      ...(data ?? []).map((v) => ({
        id: Number(v.id),
        label: v.tipo_transporte ? `${v.matricula} (${v.tipo_transporte})` : v.matricula,
      })),
    ];

    setViaturasDisponiveis(opcoes);
    return opcoes;
  }, []);

  const carregarFuncionarios = useCallback(
    async (empId: number | null, listaFuncoes: FuncaoHD[], listaViaturas: ViaturaOpcao[]) => {
      if (!empId) {
        setFuncionarios([]);
        return;
      }

      const { data, error } = await supabase
        .from('hd_funcionarios')
        .select('id, hd_empresa, user_id, funcao, viatura, ativo')
        .eq('hd_empresa', empId)
        .order('id', { ascending: false });

      if (error) {
        console.error('Erro ao carregar hd_funcionarios:', error.message);
        Alert.alert('Erro', 'Não foi possível carregar os funcionários.');
        return;
      }

      const rows = data ?? [];
      if (rows.length === 0) {
        setFuncionarios([]);
        return;
      }

      const userIds = Array.from(new Set(rows.map((r) => r.user_id).filter(Boolean)));
      const { data: perfis } = await supabase
        .from('profiles')
        .select('user_id, nome, numero')
        .in('user_id', userIds);

      const mapaPerfis = new Map<string, { nome?: string | null; numero?: string | null }>();
      (perfis ?? []).forEach((p) => {
        mapaPerfis.set(p.user_id, { nome: p.nome, numero: p.numero });
      });

      const mapaFuncoes = new Map<number, FuncaoHD>();
      listaFuncoes.forEach((f) => mapaFuncoes.set(f.id, f));

      const mapaViaturas = new Map<number, string>();
      listaViaturas.forEach((v) => {
        if (v.id !== 'none') mapaViaturas.set(v.id, v.label);
      });

      const formatados: FuncionarioItem[] = rows.map((r) => {
        const perfil = mapaPerfis.get(r.user_id);
        const fn = mapaFuncoes.get(r.funcao);
        const viaturaId = r.viatura != null ? Number(r.viatura) : null;
        const viaturaLabel =
          (viaturaId != null ? mapaViaturas.get(viaturaId) : null) || 'Nenhuma';

        return {
          id: r.id,
          hd_empresa: r.hd_empresa,
          user_id: r.user_id,
          funcao: r.funcao,
          funcao_nome: fn?.funcao || 'Funcionário',
          funcao_slug: fn?.slug,
          nome: perfil?.nome || perfil?.numero || 'Sem nome configurado',
          viaturaAtribuida: viaturaLabel,
          viatura: viaturaId,
        };
      });

      setFuncionarios(formatados);
    },
    []
  );

  useEffect(() => {
    if (loadingContexto) return;

    let ativo = true;
    const executar = async () => {
      setLoading(true);
      try {
        const [listaFuncoes, listaViaturas] = await Promise.all([
          carregarFuncoesHD(),
          carregarViaturas(activeEmpresaId),
        ]);
        if (ativo) {
          await carregarFuncionarios(activeEmpresaId, listaFuncoes, listaViaturas);
        }
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    };

    executar();
    return () => {
      ativo = false;
    };
  }, [loadingContexto, activeEmpresaId, carregarFuncoesHD, carregarViaturas, carregarFuncionarios]);

  const abrirModalAdicionar = () => {
    if (!podeGerir) {
      Alert.alert('Sem permissão', 'Apenas o proprietário ou gerente pode adicionar funcionários.');
      return;
    }
    setUsuarioEncontrado(null);
    if (funcoesHD.length > 0 && !novaFuncaoId) {
      const entregador = funcoesHD.find((f) => f.slug === 'entregador') ?? funcoesHD[0];
      setNovaFuncaoId(entregador.id);
    }
    setNovaViatura('Nenhuma');
    setModalAdicionarAberto(true);
  };

  // Função para adicionar funcionário em hd_funcionarios usando o user_id encontrado pelo telefone
  const handleAdicionarFuncionario = async () => {
    if (!podeGerir) {
      Alert.alert('Sem permissão', 'Apenas o proprietário ou gerente pode registar funcionários.');
      return;
    }
    if (!activeEmpresaId) {
      Alert.alert('Empresa não encontrada', 'Nenhuma empresa ativa foi selecionada no contexto.');
      return;
    }
    if (!usuarioEncontrado?.user_id) {
      Alert.alert('Utilizador obrigatório', 'Busque e selecione um utilizador pelo número de telefone.');
      return;
    }
    if (!novaFuncaoId) {
      Alert.alert('Função obrigatória', 'Selecione uma função.');
      return;
    }

    setSalvando(true);
    try {
      const viaturaObj = viaturasDisponiveis.find((v) => v.label === novaViatura);
      const viaturaId: number | null =
        viaturaObj && viaturaObj.id !== 'none' ? viaturaObj.id : null;

      const payload = {
        hd_empresa: activeEmpresaId,
        user_id: usuarioEncontrado.user_id,
        funcao: novaFuncaoId,
        viatura: viaturaId,
        ativo: true,
      };

      const { data, error } = await supabase
        .from('hd_funcionarios')
        .insert(payload)
        .select('id, hd_empresa, user_id, funcao, viatura, ativo')
        .single();

      if (error) {
        Alert.alert('Erro ao registar', error.message || 'Não foi possível registar o funcionário.');
        return;
      }

      const fn = funcoesHD.find((f) => f.id === novaFuncaoId);
      const novoItem: FuncionarioItem = {
        id: data?.id ?? Date.now().toString(),
        hd_empresa: activeEmpresaId,
        user_id: usuarioEncontrado.user_id,
        funcao: novaFuncaoId,
        funcao_nome: fn?.funcao || 'Funcionário',
        funcao_slug: fn?.slug,
        nome: usuarioEncontrado.nome || usuarioEncontrado.numero || 'Sem nome configurado',
        viaturaAtribuida: novaViatura,
        viatura: data?.viatura != null ? Number(data.viatura) : viaturaId,
      };

      setFuncionarios((prev) => [novoItem, ...prev]);
      setUsuarioEncontrado(null);
      setNovaViatura('Nenhuma');
      setModalAdicionarAberto(false);
    } finally {
      setSalvando(false);
    }
  };

  // Abrir detalhes/edição de um funcionário existente
  const abrirDetalhesFuncionario = (func: FuncionarioItem) => {
    setFuncionarioSelecionado(func);
    setEditFuncaoId(func.funcao);
    setEditViatura(func.viaturaAtribuida);
    setModalDetalhesAberto(true);
  };

  // Guardar alterações (Editar) em hd_funcionarios
  const handleAtualizarFuncionario = async () => {
    if (!podeGerir) {
      Alert.alert('Sem permissão', 'Apenas o proprietário ou gerente pode editar funcionários.');
      return;
    }
    if (!funcionarioSelecionado || !editFuncaoId) return;

    setSalvando(true);
    try {
      const viaturaObj = viaturasDisponiveis.find((v) => v.label === editViatura);
      const viaturaId: number | null =
        viaturaObj && viaturaObj.id !== 'none' ? viaturaObj.id : null;

      const { error } = await supabase
        .from('hd_funcionarios')
        .update({
          funcao: editFuncaoId,
          viatura: viaturaId,
        })
        .eq('id', funcionarioSelecionado.id);

      if (error) {
        Alert.alert('Erro ao atualizar', error.message || 'Não foi possível atualizar o funcionário.');
        return;
      }

      const fn = funcoesHD.find((f) => f.id === editFuncaoId);
      setFuncionarios((prev) =>
        prev.map((f) =>
          f.id === funcionarioSelecionado.id
            ? {
                ...f,
                funcao: editFuncaoId,
                funcao_nome: fn?.funcao || f.funcao_nome,
                funcao_slug: fn?.slug ?? f.funcao_slug,
                viaturaAtribuida: editViatura,
                viatura: viaturaId,
              }
            : f
        )
      );
      setModalDetalhesAberto(false);
    } finally {
      setSalvando(false);
    }
  };

  // Eliminar funcionário de hd_funcionarios
  const handleEliminarFuncionario = async () => {
    if (!podeGerir) {
      Alert.alert('Sem permissão', 'Apenas o proprietário ou gerente pode remover funcionários.');
      return;
    }
    if (!funcionarioSelecionado) return;

    setSalvando(true);
    try {
      const { error } = await supabase
        .from('hd_funcionarios')
        .delete()
        .eq('id', funcionarioSelecionado.id);

      if (error) {
        Alert.alert('Erro ao eliminar', error.message || 'Não foi possível remover o funcionário.');
        return;
      }

      setFuncionarios((prev) => prev.filter((f) => f.id !== funcionarioSelecionado.id));
      setModalDetalhesAberto(false);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <View className="flex-1 px-4 pt-4">
      {/* Cabeçalho e Botão de Adicionar */}
      <View style={{ maxWidth: '60%' }} className="mb-6 flex-row items-center justify-between">
        <View>
          <Text className="text-2xl font-black text-foreground">
            Gestão de Funcionários
          </Text>
          <Text className="text-xs text-muted-foreground mt-1">
            {funcionarios.length} membros na equipa
          </Text>
        </View>

        {/* Diálogo para Adicionar Funcionário */}
        <AlertDialog open={modalAdicionarAberto} onOpenChange={setModalAdicionarAberto}>
          <AlertDialogTrigger asChild>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={abrirModalAdicionar}
              disabled={!podeGerir}
              className={`flex-row items-center px-4 py-3 rounded-2xl shadow-md ${
                !podeGerir ? 'opacity-50' : ''
              }`}
              style={{ backgroundColor: Color }}
            >
              <Plus size={18} color="white" />
              <Text className="text-white font-bold text-sm ml-2">Novo Membro</Text>
            </TouchableOpacity>
          </AlertDialogTrigger>

          <AlertDialogContent className="w-[90%] max-h-[88%] rounded-3xl p-6 bg-card border border-border">
            <ScrollView showsVerticalScrollIndicator={false}>
              <AlertDialogHeader>
                <AlertDialogTitle className="text-xl font-black text-foreground">
                  Adicionar Funcionário
                </AlertDialogTitle>
                <AlertDialogDescription className="text-xs text-muted-foreground mt-1">
                  Busque o utilizador pelo telefone, defina a função e atribua uma viatura se aplicável.
                </AlertDialogDescription>
              </AlertDialogHeader>

              {/* Formulário de Adição */}
              <View className="my-4 gap-4">
                <BuscarUsuarioPorTelefone onUserFound={setUsuarioEncontrado} />

                <View>
                  <Text className="text-xs font-bold text-muted-foreground mb-2">FUNÇÃO</Text>
                  <View className="flex-row flex-wrap gap-2">
                    {funcoesHD.map((f) => (
                      <TouchableOpacity
                        key={f.id}
                        onPress={() => setNovaFuncaoId(f.id)}
                        className={`flex-1 min-w-[45%] py-2.5 px-3 rounded-xl border items-center ${
                          novaFuncaoId === f.id ? 'border-primary bg-primary/10' : 'border-border'
                        }`}
                      >
                        <Text
                          className={`text-xs font-bold ${
                            novaFuncaoId === f.id ? 'text-primary' : 'text-muted-foreground'
                          }`}
                        >
                          {f.funcao}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View>
                  <Text className="text-xs font-bold text-muted-foreground mb-2">ATRIBUIR VIATURA</Text>
                  <ScrollView
                    style={{ maxHeight: 120 }}
                    showsVerticalScrollIndicator={false}
                    className="border border-border rounded-xl p-2 bg-muted/30"
                  >
                    {viaturasDisponiveis.map((v) => (
                      <TouchableOpacity
                        key={String(v.id)}
                        onPress={() => setNovaViatura(v.label)}
                        className={`p-2.5 rounded-lg mb-1 ${
                          novaViatura === v.label ? 'bg-primary/20' : ''
                        }`}
                      >
                        <Text
                          className={`text-xs font-semibold ${
                            novaViatura === v.label ? 'text-primary font-bold' : 'text-foreground'
                          }`}
                        >
                          {v.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>

              <AlertDialogFooter className="flex-row justify-end gap-2">
                <AlertDialogCancel className="rounded-xl px-4 py-3 border border-border">
                  <Text className="text-muted-foreground font-bold">Cancelar</Text>
                </AlertDialogCancel>
                <AlertDialogAction
                  onPress={handleAdicionarFuncionario}
                  disabled={salvando || !usuarioEncontrado?.user_id}
                  className={`rounded-xl px-5 py-3 ${
                    !usuarioEncontrado?.user_id ? 'opacity-50' : ''
                  }`}
                  style={{ backgroundColor: Color }}
                >
                  <Text className="text-white font-bold">
                    {salvando ? 'A registar...' : 'Registar'}
                  </Text>
                </AlertDialogAction>
              </AlertDialogFooter>
            </ScrollView>
          </AlertDialogContent>
        </AlertDialog>
      </View>

      {/* Lista de Funcionários em FlatList de 2 Colunas */}
      {loading || loadingContexto ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={Color} />
        </View>
      ) : (
        <FlatList
          data={funcionarios}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
          columnWrapperStyle={{
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
          renderItem={({ item }) => {
            const isGestor =
              item.funcao_slug === 'gerente' ||
              item.funcao_nome.toLowerCase().includes('gestor');
            const IconComponent = isGestor ? Shield : Truck;

            return (
              <View className="w-[48%]">
                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() => abrirDetalhesFuncionario(item)}
                  className="flex-1"
                >
                  <Card className="flex-1 justify-between border-border/60 p-1">
                    <CardHeader className="pb-2">
                      <View
                        className="w-12 h-12 rounded-2xl items-center justify-center mb-2"
                        style={{ backgroundColor: Color + '15' }}
                      >
                        <IconComponent size={24} color={Color} />
                      </View>
                      <CardTitle className="text-base font-bold text-foreground" numberOfLines={1}>
                        {item.nome}
                      </CardTitle>
                      <Text className="text-xs font-bold text-primary mt-0.5">
                        {item.funcao_nome}
                      </Text>
                    </CardHeader>
                    <CardContent className="pt-0 pb-3">
                      <CardDescription
                        className="text-[11px] leading-4 text-muted-foreground"
                        numberOfLines={2}
                      >
                        Viatura: {item.viaturaAtribuida}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </TouchableOpacity>
              </View>
            );
          }}
        />
      )}

      {/* Modal de Detalhes / Edição / Eliminação de Funcionário Individual */}
      <AlertDialog open={modalDetalhesAberto} onOpenChange={setModalDetalhesAberto}>
        <AlertDialogContent className="w-[90%] rounded-3xl p-6 bg-card border border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-black text-foreground">
              Gerir Funcionário
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground mt-1">
              Altere a função, atualize a viatura ou remova o colaborador.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* Campos Editáveis */}
          <View className="my-4 gap-4">
            <View>
              <Text className="text-xs font-bold text-muted-foreground mb-1">COLABORADOR</Text>
              <Text className="text-base font-bold text-foreground bg-muted/40 p-3 rounded-xl border border-border">
                {funcionarioSelecionado?.nome}
              </Text>
            </View>

            <View>
              <Text className="text-xs font-bold text-muted-foreground mb-2">FUNÇÃO</Text>
              <View className="flex-row flex-wrap gap-2">
                {funcoesHD.map((f) => (
                  <TouchableOpacity
                    key={f.id}
                    disabled={!podeGerir}
                    onPress={() => setEditFuncaoId(f.id)}
                    className={`flex-1 min-w-[45%] py-2.5 px-3 rounded-xl border items-center ${
                      editFuncaoId === f.id ? 'border-primary bg-primary/10' : 'border-border'
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        editFuncaoId === f.id ? 'text-primary' : 'text-muted-foreground'
                      }`}
                    >
                      {f.funcao}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View>
              <Text className="text-xs font-bold text-muted-foreground mb-2">ATRIBUIR VIATURA</Text>
              <ScrollView
                style={{ maxHeight: 120 }}
                showsVerticalScrollIndicator={false}
                className="border border-border rounded-xl p-2 bg-muted/30"
              >
                {viaturasDisponiveis.map((v) => (
                  <TouchableOpacity
                    key={String(v.id)}
                    disabled={!podeGerir}
                    onPress={() => setEditViatura(v.label)}
                    className={`p-2.5 rounded-lg mb-1 ${
                      editViatura === v.label ? 'bg-primary/20' : ''
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        editViatura === v.label ? 'text-primary font-bold' : 'text-foreground'
                      }`}
                    >
                      {v.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          <AlertDialogFooter className="flex-row justify-between items-center mt-2">
            {podeGerir ? (
              <TouchableOpacity
                onPress={handleEliminarFuncionario}
                disabled={salvando}
                className="flex-row items-center px-4 py-3 bg-red-500/10 rounded-xl"
              >
                <Trash2 size={16} color="#ef4444" />
                <Text className="text-red-500 font-bold text-xs ml-1.5">Eliminar</Text>
              </TouchableOpacity>
            ) : (
              <View />
            )}

            <View className="flex-row gap-2">
              <AlertDialogCancel className="rounded-xl px-3 py-2.5 border border-border">
                <Text className="text-xs font-bold">Cancelar</Text>
              </AlertDialogCancel>

              {podeGerir && (
                <AlertDialogAction
                  onPress={handleAtualizarFuncionario}
                  disabled={salvando}
                  className="rounded-xl px-4 py-2.5"
                  style={{ backgroundColor: Color }}
                >
                  <Text className="text-white text-xs font-bold">
                    {salvando ? 'A salvar...' : 'Salvar'}
                  </Text>
                </AlertDialogAction>
              )}
            </View>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}