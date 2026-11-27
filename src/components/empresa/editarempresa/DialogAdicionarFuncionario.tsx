import BuscarUsuarioPorTelefone, { ProfileData } from '@/components/inicio/outros/BuscarUsuarioPorTelefone';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Text } from '@/components/ui/text';
import { supabase } from '@/utils/supabase';
import Feather from '@expo/vector-icons/Feather';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, TouchableOpacity, View } from 'react-native';

// Interface para estruturar os dados da tabela funcoes
interface FuncaoData {
  id: string;
  funcao: string;
  slug: string;
}

export function DialogAdicionarFuncionario({ empresaId }: { empresaId: string }) {
  const [open, setOpen] = useState(false);
  const [adicionando, setAdicionando] = useState(false);
  const [loadingFuncoes, setLoadingFuncoes] = useState(false);
  
  // Estados de dados
  const [funcionarioSelecionado, setFuncionarioSelecionado] = useState<ProfileData | null>(null);
  const [funcoes, setFuncoes] = useState<FuncaoData[]>([]);
  const [funcaoSelecionadaId, setFuncaoSelecionadaId] = useState<string | null>(null);

  // Busca as funções disponíveis na tabela 'funcoes'
  const carregarFuncoes = async () => {
    setLoadingFuncoes(true);
    const { data, error } = await supabase
      .from('funcoes')
      .select('id, funcao, slug');

    if (error) {
      console.log('Erro ao carregar funções:', error.message);
    } else if (data) {
      setFuncoes(data);
    }
    setLoadingFuncoes(false);
  };

  // Carrega as funções assim que o modal abre
  useEffect(() => {
    if (open) {
      carregarFuncoes();
    } else {
      // Reseta os estados quando o modal fecha
      setFuncionarioSelecionado(null);
      setFuncaoSelecionadaId(null);
    }
  }, [open]);

  // Executa a inserção na tabela funcionários utilizando os IDs mapeados
  const handleAddEmployee = async () => {
    if (!funcionarioSelecionado?.user_id) {
      Alert.alert('Aviso', 'Por favor, busque e selecione um utilizador primeiro.');
      return;
    }

    if (!funcaoSelecionadaId) {
      Alert.alert('Aviso', 'Por favor, selecione uma função para este funcionário.');
      return;
    }

    setAdicionando(true);
    console.log({ 
          empresa: empresaId,
          funcionario: funcionarioSelecionado.user_id, 
          funcao: funcaoSelecionadaId 
        })
    const { error } = await supabase
      .from('funcionarios') 
      .insert([
        { 
          empresa: empresaId,
          funcionario: funcionarioSelecionado.user_id, 
          funcao: funcaoSelecionadaId 
        }
      ]);

    if (error) {
      Alert.alert('Erro ao Adicionar', 'Não tem autorização para adicionar funcionários');
      setAdicionando(false);
    } else {
      Alert.alert('Sucesso', `${funcionarioSelecionado.nome || 'Utilizador'} foi adicionado como funcionário.`);
      setOpen(false);
      setAdicionando(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* UI CONFIGURADA: TouchableOpacity definido como padrão para o gatilho */}
      <DialogTrigger asChild>
        <TouchableOpacity 
          activeOpacity={0.7} 
          className="flex-row gap-2 items-center justify-center border border-neutral-200 dark:border-neutral-700 bg-transparent px-4 py-2.5 rounded-lg"
        >
          <Feather name="user-plus" size={14} className="text-neutral-900 dark:text-neutral-50" />
          <Text className="text-neutral-900 dark:text-neutral-50 font-medium">Funcionários</Text>
        </TouchableOpacity>
      </DialogTrigger>
      
      {/* CONTEÚDO DO MODAL */}
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-neutral-900 dark:text-neutral-50">Adicionar Funcionário</DialogTitle>
        </DialogHeader>
        
        <View className="my-2 gap-4">
          {/* Componente de busca por número */}
          <BuscarUsuarioPorTelefone onUserFound={setFuncionarioSelecionado} />

          {/* Lógica de Exibição da Lista: Só aparece após o utilizador ser encontrado */}
          {funcionarioSelecionado && (
            <View className="gap-2">
              <Text className="text-sm font-semibold text-neutral-500 dark:text-neutral-400">
                Selecione a Função
              </Text>
              
              {loadingFuncoes ? (
                <ActivityIndicator size="small" className="self-start py-2" />
              ) : (
                /* UI CORRIGIDA: Encapsulado em uma View com altura controlada 
                   para a FlatList não empurrar o botão para fora da tela */
                <View className="h-12 justify-center">
                  <FlatList
                    data={funcoes}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
                    renderItem={({ item }) => {
                      const isSelected = funcaoSelecionadaId === item.id;
                      return (
                        <Pressable
                          onPress={() => setFuncaoSelecionadaId(item.id)}
                          className={`px-4 py-2 rounded-full border justify-center items-center ${
                            isSelected 
                              ? 'bg-primary border-primary' 
                              : 'bg-neutral-100 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700'
                          }`}
                        >
                          <Text className={`font-medium text-sm ${
                            isSelected ? 'text-white' : 'text-neutral-700 dark:text-neutral-300'
                          }`}>
                            {item.funcao}
                          </Text>
                        </Pressable>
                      );
                    }}
                  />
                </View>
              )}
            </View>
          )}
        </View>
        
        {/* LÓGICA DE HABILITAÇÃO DO BOTÃO */}
        <DialogFooter>
          {/* UI CORRIGIDA: Adicionado explicitamente 'bg-primary' e opacidade controlada 
              para o botão ficar visível e reativo */}
          <TouchableOpacity
            style={{ borderColor: 'white', borderWidth: 1 }}
            className={`w-full flex-row items-center justify-center p-3 rounded-lg bg-primary ${
              adicionando || !funcionarioSelecionado || !funcaoSelecionadaId ? 'opacity-60' : 'opacity-100'
            }`} 
            onPress={handleAddEmployee} 
            disabled={adicionando || !funcionarioSelecionado || !funcaoSelecionadaId}
          >
            {adicionando ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={{ color: 'white' }} className="font-medium">
                {!funcionarioSelecionado 
                  ? 'Aguardando Utilizador...' 
                  : !funcaoSelecionadaId 
                    ? 'Selecione uma Função' 
                    : 'Confirmar Adição'
                }
              </Text>
            )}
          </TouchableOpacity>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}