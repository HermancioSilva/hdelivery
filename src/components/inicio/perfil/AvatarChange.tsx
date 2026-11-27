import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { uploadAvatar } from '@/constants/func';
import { useAuth } from '@/providers/AuthProvider'; // Ajuste o caminho conforme o seu projeto
import { supabase } from '@/utils/supabase';
import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, TouchableOpacity, View } from 'react-native';

export function AvatarChange() {
  const { user } = useAuth(); // Obtém o utilizador autenticado globalmente

  // --- ESTADOS PARA PREVIEW E DADOS ---
  const [avatar, setAvatar] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<any>(null);
  
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  // Buscar o avatar atual do utilizador na tabela profiles ao abrir ou carregar
  useEffect(() => {
    const carregarPerfil = async () => {
      if (!user?.id) return;

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('avatar_url')
          .eq('user_id', user.id)
          .single();

        if (error) throw error;
        if (data?.avatar_url) {
          setAvatar(data.avatar_url);
        }
      } catch (err) {
        console.error('Erro ao carregar perfil:', err);
      }
    };

    carregarPerfil();
  }, [user?.id]);

  // --- SELECIONAR AVATAR ---
  const selecionarAvatar = async () => {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Precisamos de acesso às tuas fotos para alterar o avatar.');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1], // Mantém o avatar quadrado
      quality: 0.8,
    });

    if (!resultado.canceled && resultado.assets?.[0]) {
      const asset = resultado.assets[0];
      setAvatar(asset.uri);
      setAvatarFile(asset);
    }
  };

  // --- ENVIAR E ATUALIZAR AVATAR NO SUPABASE ---
  const handleAtualizarAvatar = async () => {
    if (!user?.id) {
      Alert.alert('Erro', 'Utilizador não autenticado.');
      return;
    }

    if (!avatarFile) {
      Alert.alert('Informação', 'Selecione uma nova imagem para atualizar.');
      return;
    }

    setLoading(true);

    try {
      let novoAvatarUrl = avatar;

      // 1. Faz upload do novo Avatar
      if (avatarFile) {
        const url = await uploadAvatar(avatarFile);
        if (url) {
          novoAvatarUrl = url;
        } else {
          return;
        }
      }

      // 2. Persiste a nova URL na tabela profiles com base no user_id
      const { error } = await supabase
        .from('profiles')
        .update({
          avatar_url: novoAvatarUrl,
        })
        .eq('user_id', user.id);

      if (error) throw error;

      Alert.alert('Sucesso', 'Avatar atualizado com sucesso!');
      setAvatarFile(null);
      setOpen(false);
    } catch (error: any) {
      console.error('Erro ao atualizar avatar do utilizador:', error);
      Alert.alert('Erro', error.message || 'Falha ao salvar a imagem.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex-row gap-2">
          <Feather name="user" size={14} className="text-foreground" />
          <Label className="cursor-pointer">Alterar Avatar</Label>
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Foto de Perfil</DialogTitle>
          <DialogDescription>
            Atualize a sua imagem de avatar.
          </DialogDescription>
        </DialogHeader>
        
        <View className="gap-6 py-4 items-center">
          
          {/* Seção do Avatar */}
          <View className="gap-2 items-center">
            <Label>Avatar</Label>
            <TouchableOpacity 
              onPress={selecionarAvatar}
              disabled={loading}
              
              className="w-28 h-28 bg-muted border border-dashed border-border rounded-full justify-center items-center overflow-hidden active:scale-[0.98]"
            >
              {avatar ? (
                <Image cachePolicy="memory-disk" source={{ uri: avatar }} style={{ width: 200, height: 200 }} resizeMode="cover" />
              ) : (
                <Feather name="camera" size={28} className="text-muted-foreground" />
              )}
            </TouchableOpacity>
          </View>
          
        </View>
        
        <DialogFooter>
          <Button 
            className="w-full flex-row items-center justify-center" 
            onPress={handleAtualizarAvatar}
            disabled={loading || !avatarFile}
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Label className="text-primary-foreground cursor-pointer">Atualizar Avatar</Label>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}