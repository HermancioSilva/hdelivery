import { supabase } from '@/utils/supabase';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';
import { Alert, Platform } from 'react-native';

const MAX_FILE_SIZE_MB = 15;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

// Remove barra final da URL base, se houver
const WORKER_BASE_URL = (
  process.env.EXPO_PUBLIC_WORKER_URL ||
  'https://hustle.hermanciodasilva519.workers.dev'
).replace(/\/+$/, '');

export const cardBgStyle = Platform.select({
  web: {},
  native: {
    backgroundColor: 'rgba(0, 0, 0, .8)',
  },
});

async function uploadToR2(
  file: { uri: string; type?: string; mimeType?: string },
  folder: string
) {
  try {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError || !session?.access_token) {
      Alert.alert(
        'Sessão expirada',
        'Faça login novamente no aplicativo para continuar.'
      );
      return null;
    }

    const fileInfo = await FileSystem.getInfoAsync(file.uri);
    if (!fileInfo.exists) {
      throw new Error('Arquivo não encontrado no dispositivo');
    }

    if (fileInfo.size && fileInfo.size > MAX_FILE_SIZE_BYTES) {
      Alert.alert(
        'Arquivo muito grande',
        `O arquivo deve ter no máximo ${MAX_FILE_SIZE_MB}MB`
      );
      return null;
    }

    let finalUri = file.uri;
    let contentType = file.mimeType || file.type || 'application/octet-stream';
    let fileExt = file.uri.split('.').pop()?.split('?')[0]?.toLowerCase() || 'bin';

    const isImage =
      contentType.startsWith('image/') ||
      ['jpg', 'jpeg', 'png', 'webp', 'heic'].includes(fileExt);

    if (isImage) {
      const context = ImageManipulator.ImageManipulator.manipulate(file.uri);
      const renderedImage = await context.renderAsync();
      const imagemComprimida = await renderedImage.saveAsync({
        compress: 0.7,
        format: ImageManipulator.SaveFormat.WEBP,
      });

      finalUri = imagemComprimida.uri;
      contentType = 'image/webp';
      fileExt = 'webp';
    }

    const fileName = `${folder}/${Date.now()}-${Math.floor(Math.random() * 1000)}.${fileExt}`;

    const response = await fetch(finalUri);
    const blob = await response.blob();

    const uploadResponse = await fetch(`${WORKER_BASE_URL}/${fileName}`, {
      method: 'PUT',
      headers: {
        'Content-Type': contentType,
        Authorization: `Bearer ${session.access_token}`,
      },
      body: blob,
    });

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text();
      throw new Error(`Falha no upload (${uploadResponse.status}): ${errorText}`);
    }

    const data = await uploadResponse.json();
    const cleanKey = data.key.replace(/^\/+/, '');

    // Retorna a URL perfeitamente formatada
    return `${WORKER_BASE_URL}/${cleanKey}`;
  } catch (error: any) {
    console.error(`Erro no upload (${folder}):`, error);
    Alert.alert('Erro ao fazer upload', error.message || 'Erro de conexão');
    return null;
  }
}

export async function deleteFromR2(fileKeyOrUrl: string) {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      throw new Error('Usuário não autenticado');
    }

    const key = fileKeyOrUrl.replace(`${WORKER_BASE_URL}/`, '').replace(/^\/+/, '');

    const response = await fetch(`${WORKER_BASE_URL}/${key}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Falha ao deletar (${response.status}): ${errorText}`);
    }

    return true;
  } catch (error: any) {
    console.error('Erro ao deletar imagem:', error);
    return false;
  }
}

export async function uploadImageItens(file: any) { return uploadToR2(file, 'itens'); }
export async function uploadAvatar(file: any) { return uploadToR2(file, 'avatars'); }
export async function uploadImageCapaFundo(file: any) { return uploadToR2(file, 'empresa'); }
export async function uploadImageTenhoFacoPreciso(file: any) { return uploadToR2(file, 'facopreciso'); }