import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Text } from '@/components/ui/text';
import { supabase } from '@/utils/supabase';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, TextInput, View } from 'react-native';

export function DialogAlterarSenha() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Estados dos Campos
  const [novaPasse, setNovaPasse] = useState('');
  const [confirmarPasse, setConfirmarPasse] = useState('');

  // Estados de Visibilidade das Palavras-passe
  const [secureNova, setSecureNova] = useState(true);
  const [secureConfirmar, setSecureConfirmar] = useState(true);

  // Refs para navegação de foco
  const confirmarPasseRef = useRef<TextInput>(null);

  const handleUpdatePassword = async () => {
    if (loading) return;

    if (novaPasse.length < 6) {
      Alert.alert('Erro', 'A nova palavra-passe deve conter pelo menos 6 caracteres.');
      return;
    }

    if (novaPasse !== confirmarPasse) {
      Alert.alert('Erro', 'As palavras-passe introduzidas não coincidem.');
      return;
    }

    setLoading(true);

    // O Supabase atualiza a palavra-passe do utilizador atualmente autenticado na sessão
    const { error } = await supabase.auth.updateUser({
      password: novaPasse
    });

    if (error) {
      Alert.alert('Erro na Atualização', error.message);
      setLoading(false);
    } else {
      Alert.alert('Sucesso', 'A tua palavra-passe foi alterada com sucesso.');
      setLoading(false);
      // Limpa os campos e fecha o Dialog
      setNovaPasse('');
      setConfirmarPasse('');
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Pressable className="w-full bg-primary p-3 rounded-xl items-center border border-neutral-200 dark:border-neutral-700 active:opacity-90">
          <Text className="text-neutral-900 dark:text-neutral-50 font-medium">Alterar Palavra-passe</Text>
        </Pressable>
      </DialogTrigger>
      
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-neutral-900 dark:text-neutral-50">Segurança da Conta</DialogTitle>
          <DialogDescription className="text-neutral-500 dark:text-neutral-400">
            Escolha uma palavra-passe forte para proteger o seu perfil.
          </DialogDescription>
        </DialogHeader>
        
        <View className="gap-3 my-2">
          
          {/* Campo: Nova Palavra-passe */}
          <View className="relative justify-center">
            <TextInput 
              placeholder="Nova Palavra-passe" 
              placeholderTextColor="#a3a3a3"
              secureTextEntry={secureNova}
              value={novaPasse}
              onChangeText={setNovaPasse}
              returnKeyType="next"
              onSubmitEditing={() => confirmarPasseRef.current?.focus()}
              editable={!loading}
              className="w-full p-3 bg-neutral-100 dark:bg-neutral-800 text-white rounded-lg border border-neutral-200 dark:border-neutral-700 pr-16"
            />
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-2 h-8 px-2 active:bg-transparent web:hover:bg-transparent"
              onPress={() => setSecureNova(!secureNova)}
              disabled={loading}>
              <Text className="text-xs font-medium text-muted-foreground">
                {secureNova ? 'Mostrar' : 'Ocultar'}
              </Text>
            </Button>
          </View>

          {/* Campo: Confirmar Nova Palavra-passe */}
          <View className="relative justify-center">
            <TextInput 
              ref={confirmarPasseRef}
              placeholder="Confirmar Nova Palavra-passe" 
              placeholderTextColor="#a3a3a3"
              secureTextEntry={secureConfirmar}
              value={confirmarPasse}
              onChangeText={setConfirmarPasse}
              returnKeyType="send"
              onSubmitEditing={handleUpdatePassword}
              editable={!loading}
              className="w-full p-3 bg-neutral-100 dark:bg-neutral-800 text-white rounded-lg border border-neutral-200 dark:border-neutral-700 pr-16"
            />
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-2 h-8 px-2 active:bg-transparent web:hover:bg-transparent"
              onPress={() => setSecureConfirmar(!secureConfirmar)}
              disabled={loading}>
              <Text className="text-xs font-medium text-muted-foreground">
                {secureConfirmar ? 'Mostrar' : 'Ocultar'}
              </Text>
            </Button>
          </View>

        </View>
        
        <DialogFooter className="flex-row gap-2 justify-end mt-2">
          <DialogClose asChild>
            <Pressable className="bg-neutral-200 dark:bg-neutral-800 px-4 py-2.5 rounded-lg" disabled={loading}>
              <Text className="text-neutral-700 dark:text-neutral-300 font-medium">Cancelar</Text>
            </Pressable>
          </DialogClose>
          
          <Pressable 
            className="bg-primary px-4 py-2.5 rounded-lg flex-row items-center justify-center min-w-[80px]" 
            onPress={handleUpdatePassword}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text className="text-white font-medium">Alterar</Text>
            )}
          </Pressable>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}