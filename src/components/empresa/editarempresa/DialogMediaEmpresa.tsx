import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { uploadImageCapaFundo } from '@/constants/func';
import { EmpresaDados } from '@/constants/interfaces';
import { supabase } from '@/utils/supabase';
import Feather from '@expo/vector-icons/Feather';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, TouchableOpacity, View } from 'react-native';

export function DialogMediaEmpresa({ empresa }: { empresa: EmpresaDados }) {
  // --- ESTADOS PARA PREVIEW E SOLICITAÇÃO ---
  const [logo, setLogo] = useState<string | null>(empresa?.logo_url || null);
  const [capa, setCapa] = useState<string | null>(empresa?.capa_url || null);
  
  const [logoFile, setLogoFile] = useState<any>(null);
  const [capaFile, setCapaFile] = useState<any>(null);
  
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  // --- SELECIONAR LOGÓTIPO ---
  const selecionarLogo = async () => {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Precisamos de acesso às tuas fotos para alterar o logótipo.');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!resultado.canceled && resultado.assets?.[0]) {
      const asset = resultado.assets[0];
      setLogo(asset.uri);
      setLogoFile(asset);
    }
  };

  // --- SELECIONAR IMAGEM DE CAPA ---
  const selecionarCapa = async () => {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Precisamos de acesso às tuas fotos para alterar a capa.');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!resultado.canceled && resultado.assets?.[0]) {
      const asset = resultado.assets[0];
      setCapa(asset.uri);
      setCapaFile(asset);
    }
  };

  // --- ENVIAR E ATUALIZAR MÍDIAS NO SUPABASE ---
  const handleAtualizarMedias = async () => {
    if (!empresa?.id) {
      Alert.alert('Erro', 'Dados identificadores da empresa não foram encontrados.');
      return;
    }

    if (!logoFile && !capaFile) {
      Alert.alert('Informação', 'Selecione uma nova imagem para atualizar.');
      return;
    }

    setLoading(true);

    try {
      let novaLogoUrl = empresa?.logo_url;
      let novaCapaUrl = empresa?.capa_url;

      // 1. Faz upload do Logótipo se foi alterado
      if (logoFile) {
        const url = await uploadImageCapaFundo(logoFile);
        if (url){ novaLogoUrl = url}
        else{
          return 
        };
      }

      // 2. Faz upload da Capa se foi alterada
      if (capaFile) {
        const url = await uploadImageCapaFundo(capaFile);
        if (url){novaCapaUrl = url}else{
          return
        };
      }

      // 3. Persiste as novas URLs na tabela empresa do Supabase
      const { error } = await supabase
        .from('empresa')
        .update({
          logo_url: novaLogoUrl,
          capa_url: novaCapaUrl,
        })
        .eq('id', empresa.id);

      if (error) throw error;

      Alert.alert('Sucesso', 'Identidade visual atualizada com sucesso!');
      setLogoFile(null);
      setCapaFile(null);
      setOpen(false);
    } catch (error: any) {
      console.error('Erro ao atualizar mídias da empresa:', error);
      Alert.alert('Erro', error.message || 'Falha ao salvar as imagens.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex-row gap-2">
          <Feather name="image" size={14} className="text-foreground" />
          <Label className="cursor-pointer">Logótipo e Capa</Label>
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Identidade Visual</DialogTitle>
          <DialogDescription>
            Atualize o logótipo e a imagem de capa da sua vitrine.
          </DialogDescription>
        </DialogHeader>
        
        <View className="gap-6 py-4">
          
          {/* Seção do Logótipo */}
          <View className="gap-2">
            <Label>Logótipo (Quadrado)</Label>
            <TouchableOpacity 
              onPress={selecionarLogo}
              disabled={loading}
              className="w-24 h-24 bg-muted border border-dashed border-border rounded-xl justify-center items-center overflow-hidden active:scale-[0.98]"
            >
              {logo ? (
                <Image source={{ uri: logo }} className="w-full h-full" resizeMode="cover" />
              ) : (
                <Feather name="plus" size={24} className="text-muted-foreground" />
              )}
            </TouchableOpacity>
          </View>
          
          {/* Seção da Capa */}
          <View className="gap-2">
            <Label>Imagem de Capa (Horizontal)</Label>
            <TouchableOpacity 
              onPress={selecionarCapa}
              disabled={loading}
              className="w-full h-32 bg-muted border border-dashed border-border rounded-xl justify-center items-center overflow-hidden active:scale-[0.98]"
            >
              {capa ? (
                <Image source={{ uri: capa }} className="w-full h-full" resizeMode="cover" />
              ) : (
                <Feather name="camera" size={24} className="text-muted-foreground" />
              )}
            </TouchableOpacity>
          </View>
          
        </View>
        
        <DialogFooter>
          <Button 
            className="w-full flex-row items-center justify-center" 
            onPress={handleAtualizarMedias}
            disabled={loading || (!logoFile && !capaFile)}
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Label className="text-primary-foreground cursor-pointer">Atualizar Mídias</Label>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}