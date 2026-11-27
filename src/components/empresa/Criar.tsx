import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, View } from 'react-native';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { Color } from '@/constants/styles';

// Importação do teu cliente personalizado do Supabase
import { supabase } from '@/utils/supabase';

export default function CriarEmpresa() {
  // --- ESTADOS DO FORMULÁRIO ---
  const [nome, setNome] = useState('');
  const [nif, setNif] = useState('');
  const [telefone, setTelefone] = useState(''); // Estado mantido caso queiras mapear no input futuramente
  const [endereco, setEndereco] = useState('');
  const [descricao, setDescricao] = useState(''); 
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  // --- FUNÇÃO DE SUBMISSÃO CONECTADA AO SUPABASE ---
  const handleCriarEmpresa = async () => {
    if (!nome || !nif) {
      return;
    }
    
    setLoading(true);

    try {
      // 1. Obter a sessão atual do utilizador autenticado
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error('Utilizador não autenticado no sistema.');
      }

      // 2. Efetuar o insert na tabela pública "empresa"
      const { error: insertError } = await supabase
        .from('empresa')
        .insert([
          {
            nome: nome.trim(),
            nif: nif.trim(),
            descricao: descricao.trim(),
            endereco: endereco.trim(),
            user_id: user.id, // Mapeamento com o ID do criador da empresa
          }
        ]);

      // 3. Capturar erros vindos do Supabase (como a restrição da Trigger de limites)
      if (insertError) {
        throw insertError;
      }

      // Sucesso na criação
      Alert.alert('Sucesso', 'Empresa registada com sucesso na plataforma!');
      
      // Limpar formulário e fechar modal
      setNome('');
      setNif('');
      setTelefone('');
      setEndereco('');
      setDescricao('');
      setOpen(false);

    } catch (error: any) {
      // Exibe de forma limpa a mensagem retornada pela base de dados (Ex: limite atingido)
      Alert.alert('Atenção', error.message || 'Não foi possível registar a empresa.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 py-2">
      <Dialog open={open} onOpenChange={setOpen}>
        
        {/* Botão Gatilho do Dialog */}
        <DialogTrigger style={{width:200}} asChild>
          <Button
            className="h-14 flex-row items-center px-6 shadow-sm"
            style={{ backgroundColor: Color , borderRadius:10}}
          >
            <Ionicons name="business-outline" size={20} color="white" />
            <Text className="font-black text-base ml-2">Registar Empresa</Text>
          </Button>
        </DialogTrigger>


        {/* Conteúdo do Dialog com Design Unificado [30px] */}
        <DialogContent className="w-[92%] max-w-[360px] rounded-[30px] p-6 border-zinc-200 dark:border-zinc-800">
          
          <DialogHeader className="items-center border-b border-zinc-100 dark:border-zinc-800 pb-4 mb-4">
            <View className="w-12 h-12 rounded-full items-center justify-center bg-blue-50 dark:bg-blue-950/20 mb-2">
              <Ionicons name="briefcase-outline" size={22} color={Color} />
            </View>
            <DialogTitle className="text-xl font-black text-center">
              Nova Empresa
            </DialogTitle>
            <DialogDescription className="text-center text-xs font-bold opacity-50 uppercase tracking-widest mt-1 ">
              Introduza os dados da sua organização
            </DialogDescription>
          </DialogHeader>

          {/* Formulário com Scroll para evitar quebra em teclados menores */}
          <ScrollView 
            className="max-h-[380px] mb-4" 
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View className="gap-y-4 px-1">
              
              {/* Campo: Nome da Empresa */}
              <View className="gap-y-1.5">
                <Label nativeID="nome" className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1 text-white">
                  Nome da Empresa *
                </Label>
                <Input
                  aria-labelledby="nome"
                  placeholder="Ex: Exodus ScyTech"
                  value={nome}
                  onChangeText={setNome}
                  className="h-12 rounded-2xl border-zinc-200 dark:border-zinc-800 text-sm font-medium px-4"
                  editable={!loading}
                />
              </View>

              {/* Campo: NIF */}
              <View className="gap-y-1.5">
                <Label nativeID="nif" className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1 text-white">
                  NIF (Identificação Fiscal) *
                </Label>
                <Input
                  aria-labelledby="nif"
                  placeholder="Ex: 500123456"
                  value={nif}
                  onChangeText={setNif}
                  keyboardType="numeric"
                  className="h-12 rounded-2xl border-zinc-200 dark:border-zinc-800 text-sm font-medium px-4"
                  editable={!loading}
                />
              </View>

              {/* Campo: Descrição da Empresa */}
              <View className="gap-y-1.5" style={{marginBottom:10}}>
                <Label nativeID="descricao" className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1 text-white">
                  Descrição da Empresa
                </Label>
                <Input
                  aria-labelledby="descricao"
                  placeholder="Fale brevemente sobre o ramo de atuação ou serviços..."
                  value={descricao}
                  onChangeText={setDescricao}
                  multiline
                  numberOfLines={3}
                  className="min-h-[80px] pt-3 pb-3 rounded-2xl border-zinc-200 dark:border-zinc-800 text-sm font-medium px-4"
                  style={{ textAlignVertical: 'top' }}
                  editable={!loading}
                />
              </View>


              {/* Campo: Endereço */}
              <View className="gap-y-1.5">
                <Label nativeID="descricao" className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1 text-white">
                  Sede da Empresa
                </Label>
                <Input
                  aria-labelledby="endereco"
                  placeholder="Ex: Talatona, Luanda"
                  value={endereco}
                  onChangeText={setEndereco}
                  className="h-12 rounded-2xl border-zinc-200 dark:border-zinc-800 text-sm font-medium px-4"
                  editable={!loading}
                />
              </View>

            </View>
          </ScrollView>

          {/* Rodapé de Ações do Dialog */}
          <DialogFooter className="flex-row gap-x-3 border-t border-zinc-100 dark:border-zinc-800 pt-4">
            <DialogClose asChild>
              <Button 
                variant="outline" 
                className="flex-1 h-12 rounded-2xl border-zinc-200 bg-secondary dark:border-zinc-800"
                disabled={loading}
              >
                <Text className="font-bold text-sm text-white">Cancelar</Text>
              </Button>
            </DialogClose>

            <Button 
              className="flex-1 h-12 rounded-2xl flex-row justify-center items-center"
              style={{ backgroundColor: Color }}
              onPress={handleCriarEmpresa}
              disabled={loading || !nome || !nif}
            >
              {loading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <>
                  <Ionicons name="checkmark" size={18} color="white" />
                  <Text className="text-white font-black text-sm ml-1">Confirmar</Text>
                </>
              )}
            </Button>
          </DialogFooter>

        </DialogContent>
      </Dialog>
    </View>
  );
}