import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { supabase } from '@/utils/supabase';
import PhoneInput, { PhoneInputRefType } from '@linhnguyen96114/react-native-phone-input';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, View } from 'react-native';

// Interface exportada para o componente pai também conhecer o formato
export interface ProfileData {
  user_id: string;
  nome?: string;
  numero: string;
  avatar_url?: string;
}

// Definindo a Prop que o componente vai receber
interface BuscarUsuarioProps {
  onUserFound: (usuario: ProfileData | null) => void;
}

export default function BuscarUsuarioPorTelefone({ onUserFound }: BuscarUsuarioProps) {
  const [loading, setLoading] = useState(false);
  
  const [numero, setNumero] = useState('');
  const [numeroFormatado, setNumeroFormatado] = useState('');
  const [usuarioEncontrado, setUsuarioEncontrado] = useState<ProfileData | null>(null);

  const phoneInputRef = useRef<PhoneInputRefType>(null);

  const handleSearchUser = async () => {
    if (loading) return;

    if (!numero.trim()) {
      Alert.alert('Erro', 'Por favor, introduz o número de telefone.');
      return;
    }

    const checkValid = phoneInputRef.current?.isValidNumber(numero);
    if (!checkValid) {
      Alert.alert('Erro', 'Número de telefone inválido.');
      return;
    }

    setLoading(true);
    setUsuarioEncontrado(null);
    onUserFound(null); // Limpa o estado no pai também ao iniciar nova busca

    const numeroSemSinal = numeroFormatado.replace(/^\+/, '');

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('numero', numeroSemSinal)
      .maybeSingle();

    if (error) {
      Alert.alert('Erro na Busca', error.message);
      setLoading(false);
    } else if (data) {
      setUsuarioEncontrado(data);
      // Comunicação com o Pai: Envia os dados encontrados para cima
      onUserFound(data); 
      setLoading(false);
    } else {
      Alert.alert('Não Encontrado', 'Nenhum utilizador registado com este número de telefone.');
      setLoading(false);
    }
  };

  return (
    <View className="w-full bg-transparent">
      <View className="gap-1 mb-3">
        <Text className="text-sm font-semibold text-neutral-500 dark:text-neutral-400">
          Pesquisar por Telefone
        </Text>
      </View>

      <View className="gap-3">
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
            returnKeyType: 'search',
            onSubmitEditing: handleSearchUser,
            placeholderTextColor: '#a3a3a3'
          }}
          containerStyle={{ 
            backgroundColor: 'rgba(150, 150, 150, 0.1)', 
            borderWidth: 1, 
            borderColor: 'rgba(150, 150, 150, 0.2)', 
            borderRadius: 8, 
            height: 44,
            width: '100%'
          }}
          textInputStyle={{ fontSize: 16, paddingVertical: 0 }}
          codeTextStyle={{ fontSize: 16, paddingVertical: 0 }}
          flagButtonStyle={{ width: 50, marginLeft: 5 }}
          countryPickerProps={{
            withEmoji: true,
            withAlphaFilter: true,
            withCallingCode: true,
          }}
        />

        <Pressable 
          className="bg-primary w-full p-3 rounded-lg flex-row items-center justify-center min-h-[44px]"
          onPress={handleSearchUser}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text className="text-white font-medium">Buscar Utilizador</Text>
          )}
        </Pressable>
      </View>

      {usuarioEncontrado && (
        <View className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-700 gap-1 mt-3 bg-neutral-50 dark:bg-neutral-900">
          <Label className="text-neutral-500 text-xs uppercase font-bold">Utilizador Selecionado</Label>
          <Text className="text-neutral-900 dark:text-neutral-50 font-semibold text-base">
            {usuarioEncontrado.nome || 'Sem nome configurado'}
          </Text>
          <Text className="text-neutral-500 dark:text-neutral-400 text-sm">
            +{usuarioEncontrado.numero}
          </Text>
        </View>
      )}
    </View>
  );
}