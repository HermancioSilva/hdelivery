import SeletorLocalizacao, { ItemLocalizacao } from '@/components/inicio/outros/SeletorLocalizacao';
import SimplePhoneInput from '@/components/inicio/outros/SimplePhoneInput';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { Color } from '@/constants/styles';
import { supabase } from '@/utils/supabase';
import Feather from '@expo/vector-icons/Feather';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, TouchableOpacity, View } from 'react-native';

interface CategoriaEstabelecimento {
  id: string;
  nome: string;
  slug: string;
  slug_pai: string | null;
}

interface GerirEstabelecimentoProps {
  id: string;
  empresaId: string;
}

export function GerirEstabelecimento({ id, empresaId }: GerirEstabelecimentoProps) {
  const [open, setOpen] = useState(false);
  const [loadingDados, setLoadingDados] = useState(true);
  const [loadingSalvar, setLoadingSalvar] = useState(false);

  // Categorias
  const [categorias, setCategorias] = useState<CategoriaEstabelecimento[]>([]);
  const [editCategoriaPai, setEditCategoriaPai] = useState<string | null>(null);
  const [editCategoria, setEditCategoria] = useState<string>('');

  // Formulário
  const [editNome, setEditNome] = useState('');
  const [editDescricao, setEditDescricao] = useState('');
  const [editPalavrasChaves, setEditPalavrasChaves] = useState('');
  const [editEndereco, setEditEndereco] = useState('');
  const [editTelefone, setEditTelefone] = useState('');
  const [editWhatsapp, setEditWhatsapp] = useState('');
  const [editVisivel, setEditVisivel] = useState(true);
  const [editLatitude, setEditLatitude] = useState('');
  const [editLongitude, setEditLongitude] = useState('');

  const carregarCategorias = async () => {
    try {
      const { data, error } = await supabase
        .from('categorias_estabelecimentos')
        .select('id, nome, slug, slug_pai');
      if (error) throw error;
      if (data) setCategorias(data);
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar categorias:', error);
      return [];
    }
  };

  const carregarDadosEstabelecimento = async (todasCategorias: CategoriaEstabelecimento[]) => {
    try {
      setLoadingDados(true);
      const { data, error } = await supabase
        .from('estabelecimentos')
        .select('nome, descricao, palavras_chaves, endereco, telefone, whatsapp, visivel, latitude, longitude, categoria')
        .eq('id', id)
        .single();

      if (error) throw error;

      if (data) {
        setEditNome(data.nome || '');
        setEditDescricao(data.descricao || '');
        setEditPalavrasChaves(data.palavras_chaves || '');
        setEditEndereco(data.endereco || '');
        setEditTelefone(data.telefone || '');
        setEditWhatsapp(data.whatsapp || '');
        setEditVisivel(data.visivel);
        setEditLatitude(data.latitude?.toString() || '');
        setEditLongitude(data.longitude?.toString() || '');

        const slugSalvo = data.categoria || '';
        setEditCategoria(slugSalvo);

        if (slugSalvo && todasCategorias.length > 0) {
          const subcatEncontrada = todasCategorias.find((c) => c.slug === slugSalvo);
          if (subcatEncontrada && subcatEncontrada.slug_pai) {
            setEditCategoriaPai(subcatEncontrada.slug_pai);
          }
        }
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível obter as informações do estabelecimento.');
    } finally {
      setLoadingDados(false);
    }
  };

  useEffect(() => {
    if (id && open) {
      (async () => {
        const cats = await carregarCategorias();
        await carregarDadosEstabelecimento(cats);
      })();
    }
  }, [id, empresaId, open]);

  const handleLocalSelecionado = (local: ItemLocalizacao | null) => {
    if (local && local.latitude !== null && local.longitude !== null) {
      setEditLatitude(local.latitude.toString());
      setEditLongitude(local.longitude.toString());
      if (!editEndereco && !local.isGPS) {
        setEditEndereco(local.texto);
      }
    }
  };

  const handleAtualizar = async () => {
    if (!editNome || !editLatitude || !editLongitude) {
      Alert.alert('Erro', 'Por favor preencha o nome e selecione uma localização válida.');
      return;
    }

    if (!editCategoria) {
      Alert.alert('Erro', 'Por favor selecione uma subcategoria para o estabelecimento.');
      return;
    }

    setLoadingSalvar(true);
    try {
      const pontoPostGIS = `POINT(${editLongitude} ${editLatitude})`;

      const { error } = await supabase
        .from('estabelecimentos')
        .update({
          nome: editNome,
          descricao: editDescricao,
          palavras_chaves: editPalavrasChaves,
          endereco: editEndereco,
          telefone: editTelefone,
          whatsapp: editWhatsapp,
          visivel: editVisivel,
          localizacao: pontoPostGIS,
          latitude: parseFloat(editLatitude),
          longitude: parseFloat(editLongitude),
          categoria: editCategoria
        })
        .eq('id', id);

      if (error) throw error;

      Alert.alert('Sucesso', 'Estabelecimento modificado!');
      setOpen(false);
    } catch (error) {
      Alert.alert('Erro', 'Falha ao atualizar dados.');
    } finally {
      setLoadingSalvar(false);
    }
  };

  const handleEliminar = () => {
    Alert.alert(
      'Eliminar Estabelecimento',
      `Desejas mesmo apagar em definitivo o estabelecimento "${editNome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('estabelecimentos')
                .delete()
                .eq('id', id);

              if (error) throw error;

              Alert.alert('Sucesso', 'Eliminado com sucesso.');
              setOpen(false);
            } catch (error) {
              Alert.alert('Erro', 'Erro ao processar eliminação.');
            }
          }
        }
      ]
    );
  };

  const categoriasPrincipais = categorias.filter((c) => !c.slug_pai);
  const subcategoriasDisponiveis = categorias.filter(
    (c) => c.slug_pai && c.slug_pai === editCategoriaPai
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex-row items-center gap-2 bg-primary">
          <Feather name="settings" size={16} className="text-primary-foreground" />
          <Text>Editar</Text>
        </Button>
      </DialogTrigger>

      <DialogContent  className="w-[92%] max-w-[480px] border border-border self-center rounded-2xl p-5">
        <DialogHeader>
          <DialogTitle className="font-bold text-lg">Editar Estabelecimento</DialogTitle>
        </DialogHeader>

        {loadingDados ? (
          <View className="py-20 justify-center items-center">
            <ActivityIndicator color={Color} size="large" />
            <Text className="text-xs text-muted-foreground mt-2">A carregar dados...</Text>
          </View>
        ) : (
          <>
            <ScrollView  style={{maxWidth:300, width:290}} className="max-h-[480px] pr-1 gap-4 my-2" showsVerticalScrollIndicator={false}>
              <View className="gap-1.5">
                <Label nativeID="edit-nome">Nome do Estabelecimento</Label>
                <Input placeholder="Ex: Filial Centro" value={editNome} onChangeText={setEditNome} />
              </View>

              <View className="gap-1.5 mt-3">
                <Label nativeID="edit-desc">Descrição</Label>
                <Input placeholder="Breve descrição..." value={editDescricao} onChangeText={setEditDescricao} />
              </View>

              {/* SELEÇÃO HIERÁRQUICA DE CATEGORIAS */}
              <View className="gap-2 mt-3 bg-muted/20 p-3 border border-border/60 rounded-xl">
                <Label className="text-xs text-muted-foreground font-semibold">Categoria Principal:</Label>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
                  {categoriasPrincipais.map((catPai) => {
                    const isActive = editCategoriaPai === catPai.slug;
                    return (
                      <TouchableOpacity
                        style={{marginLeft:5}}
                        key={catPai.id}
                        onPress={() => {
                          setEditCategoriaPai(catPai.slug);
                          setEditCategoria('');
                        }}
                        className={`px-3 py-2 rounded-xl active:scale-95 ${isActive ? 'bg-primary' : 'bg-secondary'}`}
                      >
                        <Text className={`text-xs font-medium ${isActive ? 'text-primary-foreground' : 'text-foreground'}`}>
                          {catPai.nome}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                {editCategoriaPai && (
                  <View className="mt-2 pt-2 border-t border-border/30">
                    <Label className="text-xs text-muted-foreground font-semibold mb-1">Subcategoria:</Label>
                    {subcategoriasDisponiveis.length > 0 ? (
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
                        {subcategoriasDisponiveis.map((subCat) => {
                          const isActive = editCategoria === subCat.slug;
                          return (
                            <TouchableOpacity
                              style={{marginLeft:5}}
                              key={subCat.id}
                              onPress={() => setEditCategoria(subCat.slug)}
                              className={`px-3 py-1.5 rounded-lg active:scale-95 ${isActive ? 'bg-emerald-600' : 'bg-secondary'}`}
                            >
                              <Text className={`text-xs font-medium ${isActive ? 'text-white' : 'text-foreground'}`}>
                                {subCat.nome}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                    ) : (
                      <Text className="text-[11px] text-muted-foreground italic">Nenhuma subcategoria disponível para esta opção.</Text>
                    )}
                  </View>
                )}

                {editCategoria ? (
                  <Text className="text-[10px] text-emerald-500 mt-1 font-medium">
                    ✓ Categoria selecionada: {categorias.find((c) => c.slug === editCategoria)?.nome}
                  </Text>
                ) : null}
              </View>

              <View className="gap-1.5 mt-3">
                <Label nativeID="edit-tel">Telefone do Estabelecimento</Label>
                <SimplePhoneInput value={editTelefone} onChange={setEditTelefone} />
              </View>

              <View className="gap-1.5 mt-3">
                <Label nativeID="edit-whats">WhatsApp Comercial</Label>
                <SimplePhoneInput value={editWhatsapp} onChange={setEditWhatsapp} />
              </View>

              {/* SELETOR DE LOCALIZAÇÃO INTEGRADOR */}
              <View className="mt-3 bg-muted/20 p-3 border border-border/60 rounded-xl">
                <SeletorLocalizacao titulo='Localização' onLocalizacaoSelecionada={handleLocalSelecionado} />
              </View>

              <View className="gap-1.5 mt-3">
                <Label nativeID="edit-end">Endereço (Texto)</Label>
                <Input 
                  placeholder="Digite o endereço físico do local" 
                  value={editEndereco} 
                  onChangeText={setEditEndereco}
                />
              </View>

              <View className="gap-1.5 mt-3">
                <Label nativeID="edit-tags">Palavras-Chaves</Label>
                <Input placeholder="Ex: pizza, entrega, noite" value={editPalavrasChaves} onChangeText={setEditPalavrasChaves} />
              </View>

              <View className="flex-row items-center justify-between mt-4 bg-muted/10 p-3 rounded-xl border border-border/40">
                <View>
                  <Label nativeID="edit-visivel">Visível na Aplicação</Label>
                  <Text className="text-[11px] text-muted-foreground">Fica público para os clientes</Text>
                </View>
                <Switch checked={editVisivel} onCheckedChange={setEditVisivel} />
              </View>
            </ScrollView>

            <DialogFooter className="flex-row gap-2 pt-3 border-t border-border/20 mt-2">
              <Button variant="destructive" className="flex-1" onPress={handleEliminar} disabled={loadingSalvar}>
                <Feather name="trash-2" size={14} color="white" className="mr-2" />
                <Text>Eliminar</Text>
              </Button>
              <Button className="flex-1" onPress={handleAtualizar} disabled={loadingSalvar}>
                {loadingSalvar ? <ActivityIndicator size="small" color="#fff" /> : <Text>Salvar</Text>}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}