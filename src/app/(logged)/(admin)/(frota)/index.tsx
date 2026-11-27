import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Text } from '@/components/ui/text';
import { Color2 as Color } from '@/constants/styles';
import { supabase } from '@/utils/supabase';
import { useAuth } from '@/providers/AuthProvider';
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
  Car,
  Truck,
  Bike,
  Trash2,
} from 'lucide-react-native';

interface TipoTransporte {
  id: number;
  slug: string;
  nome: string;
}

interface Veiculo {
  id: number | string;
  hd_empresa: number;
  tipo_transporte: string;
  matricula: string;
  nota: string | null;
}

interface FrotaScreenProps {
  empresaId?: number | string;
}

export default function FrotaScreen({ empresaId }: FrotaScreenProps) {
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

  const [tiposTransporte, setTiposTransporte] = useState<TipoTransporte[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [salvando, setSalvando] = useState<boolean>(false);

  // Estados para o Modal de Adicionar
  const [modalAdicionarAberto, setModalAdicionarAberto] = useState(false);
  const [novoTipo, setNovoTipo] = useState<string>('');
  const [novaMatricula, setNovaMatricula] = useState('');
  const [novaNota, setNovaNota] = useState('');

  // Estados para o Modal de Editar/Eliminar item selecionado
  const [veiculoSelecionado, setVeiculoSelecionado] = useState<Veiculo | null>(null);
  const [modalDetalhesAberto, setModalDetalhesAberto] = useState(false);

  // Estados temporários para edição
  const [editTipo, setEditTipo] = useState<string>('');
  const [editMatricula, setEditMatricula] = useState('');
  const [editNota, setEditNota] = useState('');

  const carregarTiposTransporte = useCallback(async () => {
    const { data, error } = await supabase
      .from('tipo_transporte')
      .select('id, slug, nome')
      .order('id', { ascending: true });

    if (error) {
      console.error('Erro ao carregar tipo_transporte:', error.message);
      return;
    }

    const lista = data ?? [];
    setTiposTransporte(lista);
    if (lista.length > 0) {
      setNovoTipo((atual) => atual || lista[0].nome);
    }
  }, []);

  const carregarFrota = useCallback(async (empId: number | null) => {
    if (!empId) {
      setVeiculos([]);
      return;
    }

    const { data, error } = await supabase
      .from('hd_frota')
      .select('id, hd_empresa, tipo_transporte, matricula, nota')
      .eq('hd_empresa', empId)
      .order('id', { ascending: false });

    if (error) {
      console.error('Erro ao carregar hd_frota:', error.message);
      Alert.alert('Erro', 'Não foi possível carregar a frota.');
      return;
    }

    setVeiculos(data ?? []);
  }, []);

  useEffect(() => {
    if (loadingContexto) return;

    let ativo = true;
    const executar = async () => {
      setLoading(true);
      try {
        await carregarTiposTransporte();
        if (ativo) {
          await carregarFrota(activeEmpresaId);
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
  }, [loadingContexto, activeEmpresaId, carregarTiposTransporte, carregarFrota]);

  const abrirModalAdicionar = () => {
    if (!podeGerir) {
      Alert.alert('Sem permissão', 'Apenas o proprietário ou gerente pode adicionar veículos à frota.');
      return;
    }
    if (!novoTipo && tiposTransporte.length > 0) {
      setNovoTipo(tiposTransporte[0].nome);
    }
    setModalAdicionarAberto(true);
  };

  // Função para adicionar veículo em hd_frota
  const handleAdicionarVeiculo = async () => {
    if (!podeGerir) {
      Alert.alert('Sem permissão', 'Apenas o proprietário ou gerente pode registar veículos.');
      return;
    }
    if (!activeEmpresaId) {
      Alert.alert('Empresa não encontrada', 'Nenhuma empresa ativa foi selecionada no contexto.');
      return;
    }
    if (!novaMatricula.trim() || !novoTipo.trim()) return;

    setSalvando(true);
    try {
      const payload = {
        hd_empresa: activeEmpresaId,
        tipo_transporte: novoTipo,
        matricula: novaMatricula.trim().toUpperCase(),
        nota: novaNota.trim() || 'Sem notas adicionais',
      };

      const { data, error } = await supabase
        .from('hd_frota')
        .insert(payload)
        .select('id, hd_empresa, tipo_transporte, matricula, nota')
        .single();

      if (error) {
        Alert.alert('Erro ao registar', error.message || 'Verifique as permissões da frota.');
        return;
      }

      if (data) {
        setVeiculos((prev) => [data, ...prev]);
      }
      setNovaMatricula('');
      setNovaNota('');
      setModalAdicionarAberto(false);
    } finally {
      setSalvando(false);
    }
  };

  // Abrir detalhes/edição de um veículo existente
  const abrirDetalhesVeiculo = (veiculo: Veiculo) => {
    setVeiculoSelecionado(veiculo);
    setEditTipo(veiculo.tipo_transporte);
    setEditMatricula(veiculo.matricula);
    setEditNota(veiculo.nota ?? '');
    setModalDetalhesAberto(true);
  };

  // Guardar alterações (Editar) em hd_frota
  const handleAtualizarVeiculo = async () => {
    if (!podeGerir) {
      Alert.alert('Sem permissão', 'Apenas o proprietário ou gerente pode editar veículos.');
      return;
    }
    if (!veiculoSelecionado || !editMatricula.trim() || !editTipo.trim()) return;

    setSalvando(true);
    try {
      const matriculaFormatada = editMatricula.trim().toUpperCase();
      const notaFormatada = editNota.trim() || null;

      const { data, error } = await supabase
        .from('hd_frota')
        .update({
          tipo_transporte: editTipo,
          matricula: matriculaFormatada,
          nota: notaFormatada,
        })
        .eq('id', veiculoSelecionado.id)
        .select('id, hd_empresa, tipo_transporte, matricula, nota')
        .single();

      if (error) {
        Alert.alert('Erro ao atualizar', error.message || 'Não foi possível guardar as alterações.');
        return;
      }

      setVeiculos((prev) =>
        prev.map((v) =>
          v.id === veiculoSelecionado.id
            ? data ?? {
                ...v,
                tipo_transporte: editTipo,
                matricula: matriculaFormatada,
                nota: notaFormatada,
              }
            : v
        )
      );
      setModalDetalhesAberto(false);
    } finally {
      setSalvando(false);
    }
  };

  // Eliminar veículo de hd_frota
  const handleEliminarVeiculo = async () => {
    if (!podeGerir) {
      Alert.alert('Sem permissão', 'Apenas o proprietário ou gerente pode eliminar veículos.');
      return;
    }
    if (!veiculoSelecionado) return;

    setSalvando(true);
    try {
      const { error } = await supabase
        .from('hd_frota')
        .delete()
        .eq('id', veiculoSelecionado.id);

      if (error) {
        Alert.alert('Erro ao eliminar', error.message || 'Não foi possível eliminar o veículo.');
        return;
      }

      setVeiculos((prev) => prev.filter((v) => v.id !== veiculoSelecionado.id));
      setModalDetalhesAberto(false);
    } finally {
      setSalvando(false);
    }
  };

  // Obter ícone correspondente ao tipo de transporte
  const getIconeTipo = (nomeTipo: string) => {
    const encontrado = tiposTransporte.find(
      (t) => t.nome.toLowerCase() === nomeTipo.toLowerCase()
    );
    const chave = (encontrado?.slug || nomeTipo).toLowerCase();

    if (
      chave.includes('camiao') ||
      chave.includes('camião') ||
      chave.includes('carrinha') ||
      chave.includes('van') ||
      chave.includes('truck')
    ) {
      return Truck;
    }
    if (
      chave.includes('mota') ||
      chave.includes('cupapata') ||
      chave.includes('moto') ||
      chave.includes('bike')
    ) {
      return Bike;
    }
    return Car;
  };

  return (
    <View className="flex-1 px-4 pt-4">
      {/* Cabeçalho e Botão de Adicionar */}
      <View className="mb-6 flex-row items-center justify-between">
        <View>
          <Text className="text-2xl font-black text-foreground">
            Gestão da Frota
          </Text>
          <Text className="text-xs text-muted-foreground mt-1">
            {veiculos.length} veículos registados
          </Text>
        </View>

        {/* Diálogo para Adicionar Veículo */}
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
              <Text className="text-white font-bold text-sm ml-2">Novo Veículo</Text>
            </TouchableOpacity>
          </AlertDialogTrigger>

          <AlertDialogContent className="w-[90%] rounded-3xl p-6 bg-card border border-border">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-xl font-black text-foreground">
                Adicionar à Frota
              </AlertDialogTitle>
              <AlertDialogDescription className="text-xs text-muted-foreground mt-1">
                Insira as informações básicas do novo meio de transporte.
              </AlertDialogDescription>
            </AlertDialogHeader>

            {/* Formulário de Adição */}
            <View className="my-4 gap-4">
              <View>
                <Text className="text-xs font-bold text-muted-foreground mb-2">TIPO DE VEÍCULO</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
                  {tiposTransporte.map((t) => (
                    <TouchableOpacity
                      key={t.id}
                      onPress={() => setNovoTipo(t.nome)}
                      className={`px-3 py-2 rounded-xl border ${
                        novoTipo === t.nome ? 'border-primary bg-primary/10' : 'border-border'
                      }`}
                    >
                      <Text
                        className={`text-xs font-bold ${
                          novoTipo === t.nome ? 'text-primary' : 'text-muted-foreground'
                        }`}
                      >
                        {t.nome}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View>
                <Text className="text-xs font-bold text-muted-foreground mb-1">MATRÍCULA</Text>
                <TextInput
                  placeholder="Ex: LD-00-00-XX"
                  placeholderTextColor="#888"
                  value={novaMatricula}
                  onChangeText={setNovaMatricula}
                  className="bg-muted/50 border border-border rounded-xl p-3 text-foreground font-semibold"
                />
              </View>

              <View>
                <Text className="text-xs font-bold text-muted-foreground mb-1">NOTA (OPCIONAL)</Text>
                <TextInput
                  placeholder="Ex: Revisão pendente, zona designada..."
                  placeholderTextColor="#888"
                  value={novaNota}
                  onChangeText={setNovaNota}
                  className="bg-muted/50 border border-border rounded-xl p-3 text-foreground"
                />
              </View>
            </View>

            <AlertDialogFooter className="flex-row justify-end gap-2">
              <AlertDialogCancel className="rounded-xl px-4 py-3 border border-border">
                <Text className="text-muted-foreground font-bold">Cancelar</Text>
              </AlertDialogCancel>
              <AlertDialogAction
                onPress={handleAdicionarVeiculo}
                disabled={salvando}
                className="rounded-xl px-5 py-3"
                style={{ backgroundColor: Color }}
              >
                <Text className="text-white font-bold">
                  {salvando ? 'A registar...' : 'Registar'}
                </Text>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </View>

      {/* Lista de Veículos em FlatList de 2 Colunas */}
      {loading || loadingContexto ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={Color} />
        </View>
      ) : (
        <FlatList
          data={veiculos}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
          columnWrapperStyle={{
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
          renderItem={({ item }) => {
            const IconComponent = getIconeTipo(item.tipo_transporte);

            return (
              <View className="w-[48%]">
                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() => abrirDetalhesVeiculo(item)}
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
                      <CardTitle className="text-base font-bold text-foreground">
                        {item.tipo_transporte}
                      </CardTitle>
                      <Text className="text-xs font-mono font-semibold mt-0.5">
                        {item.matricula}
                      </Text>
                    </CardHeader>
                    <CardContent className="pt-0 pb-3">
                      <CardDescription
                        className="text-[11px] leading-4 text-muted-foreground"
                        numberOfLines={2}
                      >
                        {item.nota || 'Sem notas adicionais'}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </TouchableOpacity>
              </View>
            );
          }}
        />
      )}

      {/* Modal de Detalhes / Edição / Eliminação de Veículo Individual */}
      <AlertDialog open={modalDetalhesAberto} onOpenChange={setModalDetalhesAberto}>
        <AlertDialogContent className="w-[90%] rounded-3xl p-6 bg-card border border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-black text-foreground">
              Gerir Veículo
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground mt-1">
              Edite as informações ou remova o veículo da frota.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* Campos Editáveis */}
          <View className="my-4 gap-4">
            <View>
              <Text className="text-xs font-bold text-muted-foreground mb-2">TIPO</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
                {tiposTransporte.map((t) => (
                  <TouchableOpacity
                    key={t.id}
                    disabled={!podeGerir}
                    onPress={() => setEditTipo(t.nome)}
                    className={`px-3 py-2 mx-1 rounded-xl border ${
                      editTipo === t.nome ? 'border-primary bg-primary/10' : 'border-border'
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        editTipo === t.nome ? 'text-primary' : 'text-muted-foreground'
                      }`}
                    >
                      {t.nome}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View>
              <Text className="text-xs font-bold text-muted-foreground mb-1">MATRÍCULA</Text>
              <TextInput
                editable={podeGerir}
                value={editMatricula}
                onChangeText={setEditMatricula}
                className="bg-muted/50 border border-border rounded-xl p-3 text-foreground font-semibold"
              />
            </View>

            <View>
              <Text className="text-xs font-bold text-muted-foreground mb-1">NOTA</Text>
              <TextInput
                editable={podeGerir}
                value={editNota}
                onChangeText={setEditNota}
                className="bg-muted/50 border border-border rounded-xl p-3 text-foreground"
              />
            </View>
          </View>

          <AlertDialogFooter className="flex-row justify-between items-center mt-2">
            {podeGerir ? (
              <TouchableOpacity
                onPress={handleEliminarVeiculo}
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
                  onPress={handleAtualizarVeiculo}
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
