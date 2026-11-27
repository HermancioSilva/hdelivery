import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';
import { Alert, Linking } from 'react-native';
import { supabase } from './supabase';

/**
 * Helper genérico para upload de imagens para o Supabase
 */
async function uploadToSupabase(img: { uri: string }, folder: string) {

  const content = await FileSystem.readAsStringAsync(img.uri);
  console.log(content);

  const result=ImageManipulator.ImageManipulator.manipulate(img.uri)
  const renderedImage= await result.renderAsync()
  const imagem = await renderedImage.saveAsync({
      compress:0.7,
      format: ImageManipulator.SaveFormat.WEBP,
    });

    console.log(imagem.uri)
    
  const fileName = `${folder}/${imagem.uri.split('/').pop()}`;
  
  
  try {
    const arrayBuffer = await fetch(imagem.uri).then((res) => res.arrayBuffer());

    const { data, error } = await supabase.storage
      .from('fotos')
      .upload(fileName, arrayBuffer, {
        upsert: true,
        contentType: "image/*",
      });

    if (error) throw error;

    return supabase.storage.from('fotos').getPublicUrl(data.path).data.publicUrl;
  } catch (error: any) {
    console.error(`Erro no upload (${folder}):`, error);
    Alert.alert('Erro ao fazer upload da imagem', error.message || 'Erro desconhecido');
    return null;
  }
}

export async function uploadImageItens (img: any) {
  return uploadToSupabase(img, 'itens');
};

export async function uploadAvatar (img: any) {
  return uploadToSupabase(img, 'avatars');
};

/**
 * Corrigido: Agora recebe a instância do router como parâmetro.
 * No componente, use: onPress={() => back(router)}
 */


export const aleatorio = <T>(array: T[]): T[] => {
    if (!array) return [];
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

/**
 * Helper genérico para realizar buscas com search_vector
 */
async function baseSearch(table: string, termo: string, filters: Record<string, any>, userId: string) {
  if (!termo || termo.trim() === '') {
    Alert.alert('Atenção', 'Por favor, digite algo para pesquisar.');
    return [];
  }

  try {
    let query = supabase.from(table).select('*').eq('disponivel', true);
    
    Object.entries(filters).forEach(([key, value]) => {
      query = query.eq(key, value);
    });

    const { data, error } = await query
      .neq('user_id', userId)
      .textSearch('search_vector', termo.trim(), {
        type: 'websearch',
        config: 'portuguese'
      });

    if (error) {
      console.error(`Erro na pesquisa (${table}):`, error);
      Alert.alert('Erro', `Não foi possível pesquisar. Detalhes: ${error.message || 'Erro desconhecido'}`);
      return null;
    }

    return aleatorio(data || []);
  } catch (err) {
    console.error('Erro inesperado na pesquisa:', err);
    Alert.alert('Erro', 'Ocorreu um erro inesperado durante a pesquisa.');
    return null;
  }
}

/**
 * Abre o WhatsApp de forma segura
 */
export async function abrirWhatsApp(numero: string, mensagem: string = 'Olá, gostaria de saber mais sobre os vossos serviços.') {
  const numLimpo = numero.replace(/\D/g, ''); // Remove caracteres não numéricos
  const encodedText = encodeURIComponent(mensagem);
  const appURL = `whatsapp://send?phone=${numLimpo}&text=${encodedText}`;
  const webURL = `https://wa.me/${numLimpo}?text=${encodedText}`;

  try {
    const canOpenApp = await Linking.canOpenURL(appURL);
    if (canOpenApp) {
      await Linking.openURL(appURL);
    } else {
      await Linking.openURL(webURL);
    }
  } catch (error) {
    Alert.alert('Erro', `Não foi possível abrir o WhatsApp. Tente o número: ${numero}`);
  }
}


export function LocalizacaoPedido(){
  Alert.alert('Desculpe','De momento não é possivel fornecer localização exacta pós o mapa encontra-se indisponivel')
}