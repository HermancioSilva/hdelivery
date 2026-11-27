import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Color } from '@/constants/styles';
import { supabase } from '@/utils/supabase';
import Feather from '@expo/vector-icons/Feather';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';

interface WebLinkButtonProps {
  url?: string;
  buttonText: string;
  variant?: 'default' | 'outline' | 'secondary' | 'ghost';
  showIcon?: boolean;
  textOnly?: boolean; // Corrigido de textOnli para textOnly
  isDefault?: boolean; // Corrigido de default (palavra reservada) para isDefault
}

export default function WebLinkButton({
  url = '',
  buttonText,
  variant = 'default',
  showIcon = true,
  textOnly = false,
  isDefault = false,
}: WebLinkButtonProps) {
  const [link, setLink] = useState<string>('');

  const handlePress = async () => {
    // Escolhe o link correto com base na flag
    const caminho = isDefault ? link : url;

    try {
      if (!caminho) return;

      // Garante que o link tem o protocolo correto de forma segura
      const targetUrl = 
        caminho.startsWith('http://') || caminho.startsWith('https://') 
          ? caminho 
          : `https://${caminho}`;

      await WebBrowser.openBrowserAsync(targetUrl);
    } catch (error) {
      console.error('Erro ao abrir o link:', error);
    }
  };

  const buscaInfo = async () => {
    try {
      const { data, error } = await supabase.from('hustle').select('sem_email');

      if (error || !data || data.length === 0) return;

      if (data[0]?.sem_email) {
        setLink(data[0].sem_email);
      }
    } catch (error) {
      console.log('Erro ao buscar info do Supabase:', error);
    }
  };

  useEffect(() => {
    if (isDefault) {
      buscaInfo();
    }
  }, [isDefault]);

  // Renderização em formato de Texto simples
  if (textOnly) {
    return (
      <Text onPress={handlePress} className="text-primary dark:text-white underline">
        {buttonText}
      </Text>
    );
  }

  // Renderização em formato de Botão padrão
  return (
    <Button variant={variant} onPress={handlePress} className="flex-row items-center gap-2">
      {showIcon && (
        <Feather 
          name="external-link" 
          size={16} 
          color={variant === 'outline' ? Color : 'white'} 
        />
      )}
      <Text className={variant === 'outline' ? 'text-primary font-medium' : 'text-white font-medium'}>
        {buttonText}
      </Text>
    </Button>
  );
}