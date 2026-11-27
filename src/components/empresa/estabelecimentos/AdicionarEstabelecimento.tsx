import SeletorLocalizacao, { ItemLocalizacao } from '@/components/inicio/outros/SeletorLocalizacao';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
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

export function AdicionarEstabelecimento({ empresaId }: { empresaId: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Estados para Categorias
  const [categorias, setCategorias] = useState<CategoriaEstabelecimento[]>([]);
  const [categoriaPaiSelecionada, setCategoriaPaiSelecionada] = useState<string | null>(null);
  const [categoria, setCategoria] = useState<string>('');

  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [palavrasChaves, setPalavrasChaves] = useState('');
  const [endereco, setEndereco] = useState('');
  const [visivel, setVisivel] = useState(true);
  
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

  const carregarCategorias = async () => {
    try {
      const { data, error } = await supabase
        .from('categorias_estabelecimentos')
        .select('id, nome, slug, slug_pai');
      if (error) throw error;
      if (data) setCategorias(data);
    } catch (error) {
      console.error('Erro ao buscar categorias:', error);
    }
  };

  useEffect(() => {
    if (open) {
      carregarCategorias();
    }
  }, [open]);

  const handleLocalSelecionado = (local: ItemLocalizacao | null) => {
    if (local && local.latitude !== null && local.longitude !== null) {
      setLatitude(local.latitude.toString());
      setLongitude(local.longitude.toString());
      if (!endereco && !local.isGPS) {
        setEndereco(local.texto);
      }
    } else {
      setLatitude('');
      setLongitude('');
    }
  };

  const handleSalvar = async () => {
    if (!nome || !latitude || !longitude) {
      Alert.alert('Erro', 'Por favor preencha o nome e selecione uma localização válida.');
      return;
    }

    if (!categoria) {
      Alert.alert('Erro', 'Por favor selecione uma categoria para o estabelecimento.');
      return;
    }

    setLoading(true);
    try {
      const pontoPostGIS = `POINT(${longitude} ${latitude})`;

      const { error } = await supabase.from('estabelecimentos').insert([{
        empresa: empresaId,
        nome,
        descricao,
        palavras_chaves: palavrasChaves,
        endereco,
        localizacao: pontoPostGIS, 
        visivel,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        categoria
      }]);

      if (error) throw error;

      Alert.alert('Sucesso', 'Estabelecimento adicionado com sucesso!');
      setOpen(false);
      
      setNome(''); setDescricao(''); setPalavrasChaves(''); setEndereco(''); 
      setLatitude(''); setLongitude('');
      setCategoriaPaiSelecionada(null); setCategoria('');
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível salvar o estabelecimento.');
    } finally {
      setLoading(false);
    }
  };

  const categoriasPrincipais = categorias.filter((c) => !c.slug_pai);
  const subcategoriasDisponiveis = categorias.filter(
    (c) => c.slug_pai && c.slug_pai === categoriaPaiSelecionada
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex-row items-center gap-2 bg-primary">
          <Feather name="plus" size={16} className="text-primary-foreground" />
          <Text>Novo Estabelecimento</Text>
        </Button>
      </DialogTrigger>
      
      <DialogContent className="w-[92%] max-w-[480px] border border-border self-center rounded-2xl p-5">
        <DialogHeader>
          <DialogTitle className=" font-bold text-lg">Criar Estabelecimento</DialogTitle>
        </DialogHeader>

        <ScrollView style={{maxWidth:300, width:290}}  className="max-h-[480px] pr-1 gap-4 my-2" showsVerticalScrollIndicator={false}>
          <View className="gap-1.5">
            <Label nativeID="nome">Nome do Estabelecimento</Label>
            <Input placeholder="Ex: Filial Centro" value={nome} onChangeText={setNome} />
          </View>

          <View className="gap-1.5 mt-3">
            <Label nativeID="descricao">Descrição</Label>
            <Input placeholder="Breve descrição..." value={descricao} onChangeText={setDescricao} />
          </View>

          {/* SELEÇÃO DE CATEGORIAS */}
          <View className="gap-2 mt-3 p-3 border border-border/60 rounded-xl">
            <Label className="text-xs text-muted-foreground font-semibold">Categoria Principal:</Label>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-10">
              {categoriasPrincipais.map((catPai) => {
                const isActive = categoriaPaiSelecionada === catPai.slug;
                return (
                  <TouchableOpacity
                    style={{marginLeft:5}}
                    key={catPai.id}
                    onPress={() => {
                      setCategoriaPaiSelecionada(catPai.slug);
                      setCategoria('');
                    }}
                    className={`px-3 py-2 rounded-xl active:scale-95 ${isActive ? 'bg-primary' : 'bg-secondary'}`}
                  >
                    <Text className={`text-xs font-medium`}>
                      {catPai.nome}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {categoriaPaiSelecionada && (
              <View className="mt-2 pt-2 border-t border-border/30">
                <Label className="text-xs text-muted-foreground font-semibold mb-1">Subcategoria:</Label>
                {subcategoriasDisponiveis.length > 0 ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
                    {subcategoriasDisponiveis.map((subCat) => {
                      const isActive = categoria === subCat.slug;
                      return (
                        <TouchableOpacity
                          style={{marginLeft:5}}
                          key={subCat.id}
                          onPress={() => setCategoria(subCat.slug)}
                          className={`px-3 py-1.5 rounded-lg active:scale-95 ${isActive ? 'bg-emerald-600' : 'bg-muted/80'}`}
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

            {categoria ? (
              <Text className="text-[10px] text-emerald-500 mt-1 font-medium">
                ✓ Categoria selecionada: {categorias.find(c => c.slug === categoria)?.nome}
              </Text>
            ) : null}
          </View>

          {/* SELETOR DE LOCALIZAÇÃO INTEGRADOR */}
          <View className="mt-3 bg-muted/20 p-3 border border-border/60 rounded-xl">
            <SeletorLocalizacao titulo='Localização' onLocalizacaoSelecionada={handleLocalSelecionado} />
          </View>

          <View className="gap-1.5 mt-3">
            <Label nativeID="endereco">Endereço (Texto)</Label>
            <Input 
              placeholder="Digite o endereço físico do local" 
              value={endereco} 
              onChangeText={setEndereco}
            />
          </View>

          <View className="gap-1.5 mt-3">
            <Label nativeID="tags">Palavras-Chaves</Label>
            <Input placeholder="Ex: pizza, entrega, noite" value={palavrasChaves} onChangeText={setPalavrasChaves} />
          </View>

          <View className="flex-row items-center justify-between mt-4 bg-muted/10 p-3 rounded-xl border border-border/40">
            <View>
              <Label nativeID="visivel">Visível na Aplicação</Label>
              <Text className="text-[11px] text-muted-foreground">Fica público para os clientes</Text>
            </View>
            <Switch checked={visivel} onCheckedChange={setVisivel} />
          </View>
        </ScrollView>

        <DialogFooter className="flex-row gap-2 pt-3 border-t border-border/20 mt-2">
          <DialogClose asChild>
            <Button variant="outline" className="flex-1">
              <Text>Cancelar</Text>
            </Button>
          </DialogClose>
          <Button className="flex-1" onPress={handleSalvar} disabled={loading}>
            {loading ? <ActivityIndicator size="small" color="#fff" /> : <Text>Salvar</Text>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}