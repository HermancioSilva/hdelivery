import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { uploadImageItens } from '@/constants/func';
import { supabase } from '@/utils/supabase';
import Feather from '@expo/vector-icons/Feather';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';

interface CategoriaBD {
  slug: string;
  nome: string;
  slug_pai: string | null;
  tipo: 'produto' | 'servico';
}

interface ItemBD {
  id: string;
  nome: string;
  descricao: string | null;
  tipo: 'produto' | 'servico';
  empresa: string;
  imagem: string | null;
  palavras_chaves: string | null;
  categoria: string;
}

interface ImagemItemBD {
  id: string;
  item: string;
  url: string;
}

interface ListaItensGerenciavelProps {
  idEmpresa: string; 
  tipoFiltro: 'produto' | 'servico'; 
}

export function ListaItensGerenciavel({ idEmpresa, tipoFiltro }: ListaItensGerenciavelProps) {
  const [itens, setItens] = useState<ItemBD[]>([]);
  const [loadingItens, setLoadingItens] = useState(false);
  
  // Estados para o Modal de Edição
  const [itemSelecionado, setItemSelecionado] = useState<ItemBD | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loadingSalvar, setLoadingSalvar] = useState(false);
  const [loadingCategorias, setLoadingCategorias] = useState(false);

  // Estados dos dados de Categorias carregados do Banco
  const [todasCategorias, setTodasCategorias] = useState<CategoriaBD[]>([]);
  const [categoriasPrincipais, setCategoriasPrincipais] = useState<CategoriaBD[]>([]);
  const [subcategoriasDisponiveis, setSubcategoriasDisponiveis] = useState<CategoriaBD[]>([]);

  // Estados do Formulário de Edição
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [imageObject, setImageObject] = useState<any>(null); 
  const [palavrasChavesInput, setPalavrasChavesInput] = useState('');
  const [slugPaiSelecionado, setSlugPaiSelecionado] = useState<string>('');
  const [slugFilhoSelecionado, setSlugFilhoSelecionado] = useState<string>('');

  // Novos Estados para Outras Imagens (Galeria Secundária)
  const [imagensGaleriaExistentes, setImagensGaleriaExistentes] = useState<ImagemItemBD[]>([]);
  const [novasImagensGaleria, setNovasImagensGaleria] = useState<any[]>([]);
  const [loadingGaleria, setLoadingGaleria] = useState(false);

  useEffect(() => {
    buscarItens();
  }, [idEmpresa, tipoFiltro]);

  useEffect(() => {
    if (modalOpen) {
      carregarCategorias();
      buscarImagensSecundarias();
    }
  }, [modalOpen]);

  useEffect(() => {
    if (slugPaiSelecionado) {
      const filhas = todasCategorias.filter(cat => cat.slug_pai === slugPaiSelecionado);
      setSubcategoriasDisponiveis(filhas);
    } else {
      setSubcategoriasDisponiveis([]);
    }
  }, [slugPaiSelecionado, todasCategorias]);

  async function buscarItens() {
    setLoadingItens(true);
    try {
      const { data, error } = await supabase
        .from('itens')
        .select('*')
        .eq('empresa', idEmpresa)
        .eq('tipo', tipoFiltro);

      if (error) throw error;
      setItens(data || []);
    } catch (error: any) {
      console.error('Erro ao buscar itens:', error);
      Alert.alert('Erro', 'Não foi possível carregar a lista de itens.');
    } finally {
      setLoadingItens(false);
    }
  }

  async function buscarImagensSecundarias() {
    if (!itemSelecionado) return;
    setLoadingGaleria(true);
    try {
      const { data, error } = await supabase
        .from('imagem_item')
        .select('*')
        .eq('item', itemSelecionado.id);

      if (error) throw error;
      setImagensGaleriaExistentes(data || []);
    } catch (error) {
      console.error('Erro ao buscar galeria secundária:', error);
    } finally {
      setLoadingGaleria(false);
    }
  }

  async function carregarCategorias() {
    setLoadingCategorias(true);
    try {
      const { data, error } = await supabase
        .from('categorias')
        .select('slug, nome, slug_pai, tipo')
        .eq('tipo', tipoFiltro);

      if (error) throw error;

      if (data) {
        const dadosFormatados = data as CategoriaBD[];
        setTodasCategorias(dadosFormatados);
        
        const principais = dadosFormatados.filter(cat => !cat.slug_pai);
        setCategoriasPrincipais(principais);

        if (itemSelecionado) {
          const catAtual = dadosFormatados.find(c => c.slug === itemSelecionado.categoria);
          if (catAtual) {
            if (catAtual.slug_pai) {
              setSlugPaiSelecionado(catAtual.slug_pai);
              setSlugFilhoSelecionado(catAtual.slug);
            } else {
              setSlugPaiSelecionado(catAtual.slug);
              setSlugFilhoSelecionado('');
            }
          }
        }
      }
    } catch (error: any) {
      console.error('Erro ao carregar categorias:', error);
    } finally {
      setLoadingCategorias(false);
    }
  }

  function handleAbrirEdicao(item: ItemBD) {
    setItemSelecionado(item);
    setNome(item.nome);
    setDescricao(item.descricao || '');
    setImageObject(item.imagem ? { uri: item.imagem } : null);
    setPalavrasChavesInput(item.palavras_chaves || '');
    setSlugPaiSelecionado('');
    setSlugFilhoSelecionado('');
    setNovasImagensGaleria([]);
    setImagensGaleriaExistentes([]);
    setModalOpen(true);
  }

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

  async function handleSelectMultipleImages() {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert('Permissão negada', 'É necessário dar acesso à galeria.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets) {
      const novasUris = result.assets.map(asset => ({ uri: asset.uri }));
      setNovasImagensGaleria(prev => [...prev, ...novasUris]);
    }
  }

  function removerNovaImagemFila(index: number) {
    setNovasImagensGaleria(prev => prev.filter((_, i) => i !== index));
  }

  async function handleDeletarImagemExistente(idImagem: string) {
    try {
      const { error } = await supabase
        .from('imagem_item')
        .delete()
        .eq('id', idImagem);

      if (error) throw error;
      setImagensGaleriaExistentes(prev => prev.filter(img => img.id !== idImagem));
    } catch (error) {
      console.error('Erro ao remover imagem secundária:', error);
      Alert.alert('Erro', 'Não foi possível apagar a imagem.');
    }
  }

  async function handleUpdateItem() {
    const categoriaFinal = slugFilhoSelecionado || slugPaiSelecionado;

    if (!nome.trim() || !categoriaFinal) {
      Alert.alert('Erro', 'Por favor, preencha o nome e selecione uma categoria.');
      return;
    }

    setLoadingSalvar(true);
    try {
      let publicImageUrl = itemSelecionado?.imagem || null;

      if (imageObject && imageObject.uri && !imageObject.uri.startsWith('http')) {
        publicImageUrl = await uploadImageItens(imageObject);
        if (!publicImageUrl) {
          setLoadingSalvar(false);
          return;
        }
      }

      const { error } = await supabase
        .from('itens')
        .update({
          nome: nome.trim(),
          descricao: descricao.trim() || null,
          imagem: publicImageUrl,
          palavras_chaves: palavrasChavesInput.trim() || null,
          categoria: categoriaFinal
        })
        .eq('id', itemSelecionado?.id);

      if (error) throw error;

      if (novasImagensGaleria.length > 0 && itemSelecionado) {
        for (const imgObj of novasImagensGaleria) {
          const urlSecundaria = await uploadImageItens(imgObj);
          if (urlSecundaria) {
            await supabase
              .from('imagem_item')
              .insert({
                item: itemSelecionado.id,
                url: urlSecundaria
              });
          }
        }
      }

      Alert.alert('Sucesso', 'Alterações guardadas com sucesso!');
      setModalOpen(false);
      buscarItens();
    } catch (error: any) {
      console.error(error);
      Alert.alert('Erro ao atualizar', error.message || 'Falha de conexão.');
    } finally {
      setLoadingSalvar(false);
    }
  }

  async function handleDeletarItem(idItem: string) {
    Alert.alert(
      'Confirmar Eliminação',
      `Tem a certeza que deseja apagar permanentemente este ${tipoFiltro}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('itens')
                .delete()
                .eq('id', idItem);

              if (error) throw error;

              Alert.alert('Sucesso', 'Item removido do catálogo.');
              buscarItens();
            } catch (error: any) {
              console.error(error);
              Alert.alert('Erro', 'Não foi possível eliminar o item.');
            }
          }
        }
      ]
    );
  }

  if (loadingItens) {
    return (
      <View className="py-8 items-center justify-center">
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  return (
    <View className="w-full gap-3">
      {itens.length === 0 ? (
        <View className="py-8 items-center justify-center border border-dashed border-border rounded-xl bg-muted/30">
          <Feather name="box" size={28} className="text-muted-foreground mb-1" />
          <Text className="text-sm text-muted-foreground font-medium">Nenhum {tipoFiltro} encontrado.</Text>
        </View>
      ) : (
        itens.map((item) => (
          <TouchableOpacity
            key={item.id}
            onPress={() => handleAbrirEdicao(item)}
            delayPressIn={0}
            activeOpacity={0.7}
            className="w-full p-3 bg-card border border-border rounded-xl flex-row items-center justify-between"
          >
            <View className="flex-row items-center flex-1 pr-2 gap-3">
              <View className="w-12 h-12 rounded-lg bg-muted border border-border overflow-hidden justify-center items-center">
                {item.imagem ? (
                  <Image source={{ uri: item.imagem }} className="w-full h-full object-cover" />
                ) : (
                  <Feather name="image" size={18} className="text-muted-foreground" />
                )}
              </View>
              <View className="flex-1 gap-0.5">
                <Text className="text-sm font-semibold text-foreground" numberOfLines={1}>
                  {item.nome}
                </Text>
                {item.descricao && (
                  <Text className="text-xs text-muted-foreground" numberOfLines={1}>
                    {item.descricao}
                  </Text>
                )}
              </View>
            </View>

            <View className="flex-row items-center gap-1">
              <TouchableOpacity
                onPress={() => handleAbrirEdicao(item)}
                delayPressIn={0}
                className="p-2 rounded-lg bg-muted border border-border active:bg-muted/80"
              >
                <Feather name="edit-2" size={14} className="text-foreground" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDeletarItem(item.id)}
                delayPressIn={0}
                className="p-2 rounded-lg bg-red-50 border border-red-200 active:bg-red-100"
              >
                <Feather name="trash-2" size={14} color="#dc2626" />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        {/* Alterado: Adicionado max-h e h-full para garantir espaço ao renderizar no React Native */}
        <DialogContent className="sm:max-w-[425px] p-0 overflow-hidden h-full max-h-[85vh]">
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
            className="w-full h-full justify-between"
          >
            <View className="p-6 pb-2 flex-shrink-0">
              <DialogHeader>
                <DialogTitle>Editar {tipoFiltro === 'produto' ? 'Produto' : 'Serviço'}</DialogTitle>
                <DialogDescription>
                  Modifique os dados abaixo para atualizar a sua vitrine.
                </DialogDescription>
              </DialogHeader>
            </View>

            {/* Ajustada a flexibilidade interna do ScrollView */}
            <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
              <View className="gap-5 py-2 pb-6">
                
                {/* Imagem Principal */}
                <View className="gap-2">
                  <Label>Imagem Principal do Item</Label>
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
                        <Label className="text-xs text-muted-foreground cursor-pointer">Selecionar imagem principal</Label>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>

                {/* Upload de Outras Imagens (Galeria Secundária) */}
                <View className="gap-2 border-t border-border pt-4">
                  <Label>Outras Imagens do Catálogo</Label>
                  
                  <TouchableOpacity
                    onPress={handleSelectMultipleImages}
                    delayPressIn={0}
                    className="w-full p-4 bg-muted border border-dashed border-border rounded-xl flex-row justify-center items-center gap-2 active:opacity-80"
                  >
                    <Feather name="plus-circle" size={18} className="text-muted-foreground" />
                    <Text className="text-xs font-medium text-muted-foreground">Adicionar Fotos Secundárias</Text>
                  </TouchableOpacity>

                  {loadingGaleria && <ActivityIndicator size="small" color="#059669" className="my-2" />}

                  {/* Grid Visualizador da Galeria */}
                  {(imagensGaleriaExistentes.length > 0 || novasImagensGaleria.length > 0) && (
                    <View className="flex-row flex-wrap gap-2 mt-2">
                      
                      {/* Imagens já salvas no banco */}
                      {imagensGaleriaExistentes.map((img) => (
                        <View key={img.id} className="w-16 h-16 rounded-lg relative bg-muted border border-border overflow-hidden">
                          <Image source={{ uri: img.url }} className="w-full h-full object-cover" />
                          <TouchableOpacity
                            onPress={() => handleDeletarImagemExistente(img.id)}
                            className="absolute top-0.5 right-0.5 bg-red-600 rounded-full w-4 h-4 justify-center items-center shadow"
                          >
                            <Feather name="x" size={10} color="white" />
                          </TouchableOpacity>
                        </View>
                      ))}

                      {/* Novas imagens selecionadas em fila para upload */}
                      {novasImagensGaleria.map((img, idx) => (
                        <View key={`nova-img-${idx}`} className="w-16 h-16 rounded-lg relative bg-muted border border-emerald-300 overflow-hidden">
                          <Image source={{ uri: img.uri }} className="w-full h-full object-cover opacity-80" />
                          <TouchableOpacity
                            onPress={() => removerNovaImagemFila(idx)}
                            className="absolute top-0.5 right-0.5 bg-zinc-800 rounded-full w-4 h-4 justify-center items-center"
                          >
                            <Feather name="x" size={10} color="white" />
                          </TouchableOpacity>
                          <View className="absolute bottom-0 left-0 right-0 bg-emerald-600 h-1" />
                        </View>
                      ))}

                    </View>
                  )}
                </View>

                {/* Nome */}
                <View className="gap-2 border-t border-border pt-4">
                  <Label nativeID="edit-item-nome">Nome do {tipoFiltro === 'produto' ? 'Produto' : 'Serviço'} *</Label>
                  <Input
                    aria-labelledby="edit-item-nome"
                    value={nome}
                    onChangeText={setNome}
                  />
                </View>

                {/* Categorias Principais */}
                <View className="gap-2">
                  <Label className="mb-1">Categoria Principal *</Label>
                  {loadingCategorias ? (
                    <ActivityIndicator size="small" color="#059669" className="align-self-start" />
                  ) : (
                    <View className="w-full gap-2">
                      {categoriasPrincipais.map((cat) => {
                        const isSelected = slugPaiSelecionado === cat.slug;
                        return (
                          <TouchableOpacity
                            key={`edit-pai-${cat.slug}`}
                            onPress={() => {
                              setSlugPaiSelecionado(cat.slug);
                              setSlugFilhoSelecionado('');
                            }}
                            delayPressIn={0}
                            activeOpacity={0.7}
                            className={`w-full p-4 rounded-xl border flex-row items-center justify-between ${
                              isSelected
                                ? 'bg-emerald-50 border-emerald-500'
                                : 'bg-card border-border active:bg-muted/50'
                            }`}
                          >
                            <Label className={`text-sm cursor-pointer flex-1 pr-2 ${isSelected ? 'text-emerald-700 font-bold' : 'text-foreground font-normal'}`}>
                              {cat.nome}
                            </Label>
                            {isSelected && <Feather name="check-circle" size={16} color="#059669" />}
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </View>

                {/* Subcategorias */}
                {subcategoriasDisponiveis.length > 0 && (
                  <View className="gap-2 border-t border-border pt-4 mt-1">
                    <Label className="mb-1 text-emerald-700 font-medium">Subcategoria *</Label>
                    <View className="w-full gap-2">
                      {subcategoriasDisponiveis.map((cat) => {
                        const isSelected = slugFilhoSelecionado === cat.slug;
                        return (
                          <TouchableOpacity
                            key={`edit-filho-${cat.slug}`}
                            onPress={() => setSlugFilhoSelecionado(cat.slug)}
                            delayPressIn={0}
                            activeOpacity={0.7}
                            className={`w-full p-3.5 rounded-xl border flex-row items-center justify-between ${
                              isSelected
                                ? 'bg-emerald-600 border-emerald-600'
                                : 'bg-card border-border active:bg-muted/50'
                            }`}
                          >
                            <Label className={`text-xs cursor-pointer flex-1 pr-2 ${isSelected ? 'text-white font-bold' : 'text-muted-foreground'}`}>
                              {cat.nome}
                            </Label>
                            {isSelected && <Feather name="check" size={14} color="white" />}
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}

                {/* Palavras-Chave */}
                <View className="gap-2 border-t border-border pt-2">
                  <Label nativeID="edit-item-tags">Palavras-Chave</Label>
                  <Input
                    aria-labelledby="edit-item-tags"
                    placeholder="Ex: rapido, portatil (separadas por vírgula)"
                    value={palavrasChavesInput}
                    onChangeText={setPalavrasChavesInput}
                  />
                </View>

                {/* Descrição */}
                <View className="gap-2">
                  <Label nativeID="edit-item-desc">Descrição</Label>
                  <Textarea
                    aria-labelledby="edit-item-desc"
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
                  onPress={handleUpdateItem}
                  disabled={loadingSalvar}
                >
                  {loadingSalvar ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <Label className="text-primary-foreground cursor-pointer font-medium">
                      Guardar Alterações
                    </Label>
                  )}
                </Button>
              </DialogFooter>
            </View>
          </KeyboardAvoidingView>
        </DialogContent>
      </Dialog>
    </View>
  );
}