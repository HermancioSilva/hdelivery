import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Text } from '@/components/ui/text';
import { supabase } from '@/utils/supabase';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, TextInput, View } from 'react-native';

// Definimos as props para receber os dados atuais vindos do ecrã de perfil
interface DialogEditarPerfilProps {
  nomeAtual?: string | null; 
  biografiaAtual?: string | null;
}

export function DialogEditarPerfil({ nomeAtual, biografiaAtual }: DialogEditarPerfilProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Estados dos Campos
  const [nome, setNome] = useState('');
  const [biografia, setBiografia] = useState('');

  // Ref para navegação de foco do teclado
  const biografiaInputRef = useRef<TextInput>(null);

  // Sempre que o modal for aberto, injeta os dados atuais nos inputs
  useEffect(() => {
    if (open) {
      setNome(nomeAtual || '');
      setBiografia(biografiaAtual || '');
    }
  }, [open, nomeAtual, biografiaAtual]);

  const handleUpdateProfile = async () => {
    if (loading) return;

    if (!nome.trim()) {
      Alert.alert('Erro', 'Por favor, introduz o teu nome.');
      return;
    }

    setLoading(true);

    try {
      // 1. Obtém o utilizador autenticado atual para pegar o ID
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error('Utilizador não autenticado.');
      }

      // 2. Atualiza diretamente na tabela profiles as colunas nome e biografia
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          nome: nome.trim(),
          biografia: biografia.trim(),
        })
        .eq('user_id', user.id);

      if (updateError) {
        throw updateError;
      }

      Alert.alert('Sucesso', 'O teu perfil foi atualizado com sucesso.');
      setLoading(false);
      setOpen(false); // Fecha o Dialog de forma limpa
    } catch (error: any) {
      Alert.alert('Erro ao guardar', error.message || 'Ocorreu um erro ao atualizar o perfil.');
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Pressable className="w-full bg-primary p-3 rounded-xl items-center active:opacity-90">
          <Text className="text-white font-medium">Editar Perfil</Text>
        </Pressable>
      </DialogTrigger>
      
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-neutral-900 dark:text-neutral-50">Editar Perfil</DialogTitle>
          <DialogDescription className="text-neutral-500 dark:text-neutral-400">
            Modifique o seu nome público e a sua biografia profissional.
          </DialogDescription>
        </DialogHeader>
        
        <View className="gap-3 my-2">
          {/* Campo: Nome Completo com Letras Brancas */}
          <TextInput 
            placeholder="Nome Completo" 
            placeholderTextColor="#a3a3a3"
            value={nome}
            onChangeText={setNome}
            returnKeyType="next"
            onSubmitEditing={() => biografiaInputRef.current?.focus()}
            editable={!loading}
            className="w-full p-3 bg-neutral-100 dark:bg-neutral-800 text-white rounded-lg border border-neutral-200 dark:border-neutral-700"
          />
          
          {/* Campo: Biografia Multiline com Letras Brancas */}
          <TextInput 
            ref={biografiaInputRef}
            placeholder="Biografia" 
            placeholderTextColor="#a3a3a3"
            multiline
            numberOfLines={3}
            value={biografia}
            onChangeText={setBiografia}
            editable={!loading}
            textAlignVertical="top"
            className="w-full p-3 bg-neutral-100 dark:bg-neutral-800 text-white rounded-lg border border-neutral-200 dark:border-neutral-700 min-h-[80px]"
          />
        </View>
        
        <DialogFooter className="flex-row gap-2 justify-end">
          <DialogClose asChild>
            <Pressable className="bg-neutral-200 dark:bg-neutral-800 px-4 py-2.5 rounded-lg" disabled={loading}>
              <Text className="text-neutral-700 dark:text-neutral-300 font-medium">Cancelar</Text>
            </Pressable>
          </DialogClose>
          
          <Pressable 
            className="bg-primary px-4 py-2.5 rounded-lg flex-row items-center justify-center min-w-[85px]"
            onPress={handleUpdateProfile}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text className="text-white font-medium">Guardar</Text>
            )}
          </Pressable>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}