import { Color } from '@/constants/styles';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Linking, StyleSheet, Text, TouchableOpacity } from 'react-native';

// Estilos atualizados para suportar cores diferentes
const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    gap: 10,
    width: '100%',
  },
  button: {
    margin: 2,
    width: 150,
    height: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: 10,
    borderRadius: 15, // Mudei para 15 para combinar com o layout do EditImovel
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 10,
    fontSize: 10,
  },
});

type SocialType = 'whatsapp' | 'facebook' | 'instagram' | 'tiktok' | 'website' | 'telefone';

interface SocialButtonsProps {
  nom: string;
  valor: string; // Pode ser o número ou a URL
  tipo: SocialType;
}

export default function SocialButtons({ nom, valor, tipo }: SocialButtonsProps) {
  
  if (!valor || !nom) return null;

  /**
   * Função auxiliar para formatar números de telefone.
   * Verifica se começa com '+'. Se não, adiciona.
   * Remove espaços e caracteres não numéricos.
   */
  const formatarNumeroTelefone = (numero: string) => {
    // Remove tudo que não for número ou o sinal de +
    const numeroLimpo = numero.replace(/[^\d+]/g, '');
    
    // Se já começa com +, retorna o número limpo
    if (numeroLimpo.startsWith('+')) {
      return numeroLimpo;
    }
    
    // Caso contrário, adiciona o + e retorna
    return `+${numeroLimpo}`;
  };

  const handlePress = async () => {
    let url = '';
    let webUrl = '';

    switch (tipo) {
      case 'whatsapp':
        // Formata o número garantindo o prefixo +
        const numeroWhatsapp = formatarNumeroTelefone(valor);
        const message = encodeURIComponent(`Olá, gostaria de saber mais sobre: ${nom}`);
        url = `whatsapp://send?phone=${numeroWhatsapp}&text=${message}`;
        webUrl = `https://wa.me/${numeroWhatsapp}?text=${message}`;
        break;
      
      case 'telefone':
        // Formata o número garantindo o prefixo + para o discador
        const numeroLigar = formatarNumeroTelefone(valor);
        url = `tel:${numeroLigar}`;
        webUrl = url; // Protocolo tel abre direto, não tem versão web
        break;

      case 'facebook':
        // Se for apenas o ID ou user, tenta abrir no app, senão abre a URL
        url = valor.includes('http') ? valor : `fb://facewebmodal/f?href=${valor}`;
        webUrl = valor.includes('http') ? valor : `https://facebook.com/${valor}`;
        break;

      case 'instagram':
        const instaUser = valor.replace('@', '');
        url = `instagram://user?username=${instaUser}`;
        webUrl = `https://instagram.com/${instaUser}`;
        break;

      case 'tiktok':
        url = valor.includes('http') ? valor : `snssdk1128://feed`; // Deep link básico
        webUrl = valor.includes('http') ? valor : `https://tiktok.com/@${valor.replace('@', '')}`;
        break;

      case 'website':
        url = valor.includes('http') ? valor : `https://${valor}`;
        webUrl = url;
        break;
    }

    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        // Se falhar o deep link, tenta a URL web (exceto para telefone tel:)
        if (webUrl.startsWith('http')) {
            await Linking.openURL(webUrl);
        } else {
            // Caso não consiga abrir o tel: (como em simuladores)
            Alert.alert('Erro', `Não foi possível iniciar a chamada para: ${valor}`);
        }
      }
    } catch (error) {
      Alert.alert('Erro', `Não foi possível abrir a aplicação para: ${tipo}`);
    }
  };

  // Configuração visual baseada no tipo
  const getConfig = () => {
    switch (tipo) {
      case 'whatsapp': return { icon: 'logo-whatsapp', color: '#25D366', label: 'WhatsApp' };
      case 'facebook': return { icon: 'logo-facebook', color: '#1877F2', label: 'Facebook' };
      case 'instagram': return { icon: 'logo-instagram', color: '#E1306C', label: 'Instagram' };
      case 'tiktok': return { icon: 'logo-tiktok', color: '#000000', label: 'TikTok' };
      case 'telefone': return { icon: 'call-outline', color: Color, label: 'Telefone' };
      default: return { icon: 'globe-outline', color: '#3B82F6', label: 'Website' };
    }
  };

  const config = getConfig();

  return (
    <TouchableOpacity 
      onPress={handlePress} 
      style={[styles.button, { backgroundColor: config.color }]}
    >
      <Ionicons name={config.icon as any} size={20} color="white" />
      <Text numberOfLines={2} style={styles.buttonText}>{nom}</Text>
    </TouchableOpacity>
  );
}