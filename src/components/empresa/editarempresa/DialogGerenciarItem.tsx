import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { uploadImageItens } from '@/constants/func';
import { supabase } from '@/utils/supabase';
import Feather from '@expo/vector-icons/Feather';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity, View } from 'react-native';

interface CategoriaBD {
  slug: string;
  nome: string;
  slug_pai: string | null;
  tipo: 'produto' | 'servico';
}

interface DialogGerenciarItemProps {
  id: string; // ID da empresa
  tipoPadrao: 'produto' | 'servico'; // Define se o componente cria Produto ou Serviço
  onSuccess?: () => void; // Callback após criação bem-sucedida
}

export function DialogGerenciarItem({ id, tipoPadrao, onSuccess }: DialogGerenciarItemProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingCategorias, setLoadingCategorias] = useState(false);

  // Estados dos dados carregados do Banco
  const [todasCategorias, setTodasCategorias] = useState<CategoriaBD[]>([]);
  const [categoriasPrincipais, setCategoriasPrincipais] = useState<CategoriaBD[]>([]);
  const [subcategoriasDisponiveis, setSubcategoriasDisponiveis] = useState<CategoriaBD[]>([]);

  // Estados do Formulário
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [imageObject, setImageObject] = useState<any>(null); // Guarda o objeto local da imagem ({ uri })
  const [palavrasChavesInput, setPalavrasChavesInput] = useState('');
  
  // Estados de Seleção de Categoria
  const [slugPaiSelecionado, setSlugPaiSelecionado] = useState<string>('');
  const [slugFilhoSelecionado, setSlugFilhoSelecionado] = useState<string>('');

  // 1. Carregar as categorias filtrando pelo tipo correto quando o Modal abrir
  useEffect(() => {
    if (open) {
      carregarCategorias();
    } else {
      // Reseta as seleções ao fechar o modal para evitar lixo de estado
      setSlugPaiSelecionado('');
      setSlugFilhoSelecionado('');
      setSubcategoriasDisponiveis([]);
    }
  }, [open, tipoPadrao]);

  // 2. Atualizar subcategorias quando uma categoria principal for escolhida
  useEffect(() => {
    if (slugPaiSelecionado) {
      const filhas = todasCategorias.filter(cat => cat.slug_pai === slugPaiSelecionado);
      setSubcategoriasDisponiveis(filhas);
    } else {
      setSubcategoriasDisponiveis([]);
    }
    setSlugFilhoSelecionado(''); // Reseta a subcategoria anterior obrigatoriamente
  }, [slugPaiSelecionado, todasCategorias]);

  async function carregarCategorias() {
    setLoadingCategorias(true);
    try {
      const { data, error } = await supabase
        .from('categorias')
        .select('slug, nome, slug_pai, tipo')
        .eq('tipo', tipoPadrao);

      if (error) throw error;

      if (data) {
        const dadosFormatados = data as CategoriaBD[];
        setTodasCategorias(dadosFormatados);
        const principais = dadosFormatados.filter(cat => !cat.slug_pai);
        setCategoriasPrincipais(principais);
      }
    } catch (error: any) {
      console.error('Erro ao carregar categorias:', error);
      Alert.alert('Erro', 'Não foi possível carregar as categorias.');
    } finally {
      setLoadingCategorias(false);
    }
  }

  // Handler para selecionar uma imagem local da galeria do dispositivo
  async function handleSelectImage() {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('Permissão negada', 'É necessário dar acesso à galeria para escolher uma imagem.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      setImageObject({ uri: result.assets[0].uri });
    }
  }

  // 3. Executa o upload se necessário e submete os dados finais
  async function handleCreateItem() {
    const categoriaFinal = slugFilhoSelecionado || slugPaiSelecionado;

    if (!nome.trim() || !categoriaFinal) {
      Alert.alert('Erro', 'Por favor, preencha o nome e selecione uma categoria.');
      return;
    }

    setLoading(true);

    try {
      let publicImageUrl = null;

      if (imageObject) {
        publicImageUrl = await uploadImageItens(imageObject);
        if (!publicImageUrl) {
          setLoading(false);
          return; 
        }
      }

      const palavras_chaves = palavrasChavesInput
        .split(',')
        .map(tag => tag.trim().toLowerCase())
        .filter(tag => tag.length > 0);

      const { error } = await supabase
        .from('itens')
        .insert([
          {
            nome: nome.trim(),
            descricao: descricao.trim() || null,
            tipo: tipoPadrao, 
            empresa: id,
            imagem: publicImageUrl, 
            palavras_chaves: palavras_chaves.length > 0 ? palavras_chaves : null,
            categoria: categoriaFinal
          }
        ]);

      if (error) throw error;

      Alert.alert('Sucesso', `${tipoPadrao === 'produto' ? 'Produto' : 'Serviço'} publicado com sucesso!`);
      
      // Limpar formulário
      setNome('');
      setDescricao('');
      setImageObject(null);
      setPalavrasChavesInput('');
      setSlugPaiSelecionado('');
      setSlugFilhoSelecionado('');
      setOpen(false);

      if (onSuccess) onSuccess();
    } catch (error: any) {
      console.error(error);
      Alert.alert('Erro ao salvar', error.message || 'Erro de conexão com o banco.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="default" className="flex-row gap-2 bg-emerald-600 active:bg-emerald-700">
          <Feather name="plus-circle" size={14} color="white" />
          <Label className="text-white cursor-pointer">
            Novo {tipoPadrao === 'produto' ? 'Produto' : 'Serviço'}
          </Label>
        </Button>
      </DialogTrigger>
      
      {/* Ajustado: Fixado a altura máxima e h-full para renderização robusta no React Native */}
      <DialogContent className="sm:max-w-[425px] p-0 overflow-hidden h-full max-h-[85vh]">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="w-full h-full justify-between"
        >
          <View className="p-6 pb-2 flex-shrink-0">
            <DialogHeader>
              <DialogTitle>Cadastrar {tipoPadrao === 'produto' ? 'Produto' : 'Serviço'}</DialogTitle>
              <DialogDescription>
                Insira as informações na vitrine da sua empresa.
              </DialogDescription>
            </DialogHeader>
          </View>
          
          <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
            <View className="gap-4 py-2 pb-6">
              
              {/* Componente Seleção da Imagem */}
              <View className="gap-2">
                <Label>Imagem do Item</Label>
                <TouchableOpacity 
                  onPress={handleSelectImage}
                  delayPressIn={0}
                  className="w-full h-32 bg-muted border border-dashed border-border rounded-xl justify-center items-center overflow-hidden active:scale-[0.99] transition-all"
                >
                  {imageObject ? (
                    <Image source={{ uri: imageObject.uri }} className="w-full h-full object-cover" />
                  ) : (
                    <View className="items-center gap-1">
                      <Feather name="upload-cloud" size={24} className="text-muted-foreground" />
                      <Label className="text-xs text-muted-foreground cursor-pointer">Selecionar imagem do dispositivo</Label>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              {/* Nome */}
              <View className="gap-2">
                <Label nativeID="item-nome">Nome do {tipoPadrao === 'produto' ? 'Produto' : 'Serviço'} *</Label>
                <Input 
                  aria-labelledby="item-nome" 
                  placeholder={tipoPadrao === 'produto' ? "Ex: Computador i7" : "Ex: Consultoria de TI"} 
                  value={nome}
                  onChangeText={setNome}
                />
              </View>

              {/* SELEÇÃO DINÂMICA DE CATEGORIAS */}
              <View className="gap-2">
                <Label>Categoria Principal *</Label>
                {loadingCategorias ? (
                  <ActivityIndicator size="small" color="#059669" className="align-self-start" />
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2 py-1">
                    {categoriasPrincipais.map((cat) => (
                      <TouchableOpacity
                        key={`pai-${cat.slug}`}
                        onPress={() => setSlugPaiSelecionado(cat.slug)}
                        delayPressIn={0}
                        className={`px-3 py-2 rounded-full border ${slugPaiSelecionado === cat.slug ? 'bg-emerald-600 border-emerald-600' : 'bg-background border-border'}`}
                      >
                        <Label className={`text-xs cursor-pointer ${slugPaiSelecionado === cat.slug ? 'text-white font-bold' : 'text-foreground'}`}>
                          {cat.nome}
                        </Label>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>

              {/* SUBCATEGORIA */}
              {subcategoriasDisponiveis.length > 0 && (
                <View className="gap-2">
                  <Label>Subcategoria *</Label>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2 py-1">
                    {subcategoriasDisponiveis.map((cat) => (
                      <TouchableOpacity
                        key={`filho-${cat.slug}`}
                        onPress={() => setSlugFilhoSelecionado(cat.slug)}
                        delayPressIn={0}
                        className={`px-3 py-2 rounded-full border ${slugFilhoSelecionado === cat.slug ? 'bg-emerald-500 border-emerald-500' : 'bg-background border-border'}`}
                      >
                        <Label className={`text-xs cursor-pointer ${slugFilhoSelecionado === cat.slug ? 'text-white font-bold' : 'text-foreground'}`}>
                          {cat.nome}
                        </Label>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Palavras-Chaves */}
              <View className="gap-2">
                <Label nativeID="item-tags">Palavras-Chave</Label>
                <Input 
                  aria-labelledby="item-tags" 
                  placeholder="Ex: rapido, portatil, intel (separadas por vírgula)" 
                  value={palavrasChavesInput}
                  onChangeText={setPalavrasChavesInput}
                />
              </View>

              {/* Descrição */}
              <View className="gap-2">
                <Label nativeID="item-desc">Descrição</Label>
                <Textarea 
                  aria-labelledby="item-desc" 
                  placeholder="Descreva os diferenciais do item..." 
                  numberOfLines={4} 
                  value={descricao}
                  onChangeText={setDescricao}
                />
              </View>

            </View>
          </ScrollView>
          
          <View className="p-6 pt-2 flex-shrink-0 bg-card border-t border-border">
            <DialogFooter>
              <Button 
                className="w-full bg-emerald-600 active:bg-emerald-700" 
                onPress={handleCreateItem}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Label className="text-primary-foreground cursor-pointer font-medium">
                    Publicar {tipoPadrao === 'produto' ? 'Produto' : 'Serviço'}
                  </Label>
                )}
              </Button>
            </DialogFooter>
          </View>
        </KeyboardAvoidingView>
      </DialogContent>
    </Dialog>
  );
}