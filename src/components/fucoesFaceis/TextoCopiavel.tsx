import { useGlobalAlert } from '@/providers/AlertProvider';
import * as Clipboard from 'expo-clipboard';
import { Text, TouchableOpacity } from 'react-native';

interface CopiavelProps {
  texto: string;
}

export function TextoCopiavel({ texto }: CopiavelProps) {
  const { showAlert } = useGlobalAlert();

  const copiarParaAreaDeTransferencia = async () => {
    await Clipboard.setStringAsync(texto);
    showAlert({
      title: 'Copiado!',
      message: `Código ${texto} copiado para a área de transferência.`,
    });
  };

  return (
    <TouchableOpacity onPress={copiarParaAreaDeTransferencia}>
      <Text className="font-mono text-primary font-bold">{texto}</Text>
    </TouchableOpacity>
  );
}