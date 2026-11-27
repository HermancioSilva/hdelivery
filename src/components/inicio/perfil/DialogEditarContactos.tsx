import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Text } from '@/components/ui/text';
import { supabase } from '@/utils/supabase';
import PhoneInput, { PhoneInputRefType } from '@linhnguyen96114/react-native-phone-input';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, View } from 'react-native';

export function DialogEditarContactos() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Estados do Número de Telefone
  const [numero, setNumero] = useState('');
  const [numeroFormatado, setNumeroFormatado] = useState('');

  // Ref do PhoneInput
  const phoneInputRef = useRef<PhoneInputRefType>(null);

  // Atualiza diretamente na tabela profiles a coluna numero
  const handleUpdateContacts = async () => {
    if (loading) return;

    if (!numero.trim()) {
      Alert.alert('Erro', 'Por favor, introduz o teu novo número de telefone.');
      return;
    }

    const checkValid = phoneInputRef.current?.isValidNumber(numero);
    if (!checkValid) {
      Alert.alert('Erro', 'Número de telefone inválido.');
      return;
    }

    setLoading(true);

    try {
      // 1. Obtém o utilizador autenticado atual para pegar o ID
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error('Utilizador não autenticado.');
      }

      // 2. Atualiza diretamente na tabela profiles a coluna numero
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          numero: numeroFormatado.trim(),
        })
        .eq('user_id', user.id);

      if (updateError) {
        throw updateError;
      }

      Alert.alert('Sucesso', 'O teu número de telefone foi atualizado com sucesso.');
      setLoading(false);
      setOpen(false); // Fecha o Dialog de forma limpa
      setNumero('');
    } catch (error: any) {
      Alert.alert('Erro ao guardar', error.message || 'Ocorreu um erro ao atualizar o número.');
      setLoading(false);
    }
  };

  return (
    <View>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Pressable className="w-full bg-primary p-3 rounded-xl items-center border border-neutral-200 dark:border-neutral-700 active:opacity-90">
            <Text className="text-neutral-900 dark:text-neutral-50 font-medium">Editar Contactos</Text>
          </Pressable>
        </DialogTrigger>
        
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-neutral-900 dark:text-neutral-50">Contacto</DialogTitle>
            <DialogDescription className="text-neutral-500 dark:text-neutral-400">
              Mantenha o seu número de telefone atualizado.
            </DialogDescription>
          </DialogHeader>
          
          <View className="gap-3 my-2">
            <View className="gap-1">
              <PhoneInput
                ref={phoneInputRef}
                defaultValue={numero}
                defaultCode="AO"
                layout="first"
                onChangeText={setNumero}
                onChangeFormattedText={setNumeroFormatado}
                withDarkTheme
                withShadow={false}
                placeholder="9XX XXX XXX"
                textInputProps={{
                  returnKeyType: 'send',
                  onSubmitEditing: handleUpdateContacts
                }}
                containerStyle={{ 
                  backgroundColor: 'rgba(250, 250, 250, .1)', 
                  borderWidth: 1, 
                  borderColor: 'rgba(226, 232, 240, 0.2)', 
                  borderRadius: 8, 
                  height: 44,
                  width: '100%'
                }}
                textInputStyle={{ color: '#fff', fontSize: 16, paddingVertical: 0 }}
                codeTextStyle={{ color: '#fff', fontSize: 16, paddingVertical: 0 }}
                flagButtonStyle={{ width: 50, marginLeft: 5 }}
                countryPickerProps={{
                  withEmoji: true,
                  withAlphaFilter: true,
                  withCallingCode: true,
                }}
              />
            </View>
          </View>
          
          <DialogFooter className="flex-row gap-2 justify-end">
            <DialogClose asChild>
              <Pressable className="bg-neutral-200 dark:bg-neutral-800 px-4 py-2.5 rounded-lg" disabled={loading}>
                <Text className="text-neutral-700 dark:text-neutral-300 font-medium">Cancelar</Text>
              </Pressable>
            </DialogClose>
            
            <Pressable 
              className="bg-primary px-4 py-2.5 rounded-lg flex-row items-center justify-center min-w-[90px]"
              onPress={handleUpdateContacts}
              disabled={loading}>
              {loading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text className="text-white font-medium">Atualizar</Text>
              )}
            </Pressable>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  );
}