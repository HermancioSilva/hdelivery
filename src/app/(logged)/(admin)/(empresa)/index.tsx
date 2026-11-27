import React, { useState } from 'react';
import { View, FlatList, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { Text } from '@/components/ui/text';
import { Color2 as Color } from '@/constants/styles';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Building2,
  Plus,
  FileText,
  MapPin,
  Phone,
  Mail,
  Image as ImageIcon,
  Share2,
  Trash2,
} from 'lucide-react-native';

interface InfoEmpresa {
  id: string;
  categoria: 'Nome' | 'NIF' | 'Endereço' | 'Contacto' | 'Email' | 'Logo' | 'Mídias';
  titulo: string;
  valor: string;
}

const CATEGORIAS = ['Nome', 'NIF', 'Endereço', 'Contacto', 'Email', 'Logo', 'Mídias'] as const;

export default function EmpresaScreen() {
  // Estado inicial com dados base da empresa (Exodus ScyTech / H Delivery)
  const [dadosEmpresa, setDadosEmpresa] = useState<InfoEmpresa[]>([
    { id: '1', categoria: 'Nome', titulo: 'Nome Comercial', valor: 'Exodus ScyTech / H Delivery' },
    { id: '2', categoria: 'NIF', titulo: 'NIF (Número de Identificação Fiscal)', valor: '5001234567' },
    { id: '3', categoria: 'Endereço', titulo: 'Sede Principal', valor: 'Talatona, Luanda - Angola' },
    { id: '4', categoria: 'Contacto', titulo: 'Telefone de Apoio', valor: '+244 923 456 789' },
    { id: '5', categoria: 'Email', titulo: 'E-mail Corporativo', valor: 'geral@exodusscytech.com' },
    { id: '6', categoria: 'Logo', titulo: 'Logótipo Oficial', valor: 'icon_hdelivery.png (1024x1024)' },
    { id: '7', categoria: 'Mídias', titulo: 'Redes Sociais e Mídias', valor: '@hdelivery.ao / youtube.com/@exodus' },
  ]);

  // Estados para o Modal de Adicionar
  const [modalAdicionarAberto, setModalAdicionarAberto] = useState(false);
  const [novaCategoria, setNovaCategoria] = useState<typeof CATEGORIAS[number]>('Logo');
  const [novoTitulo, setNovoTitulo] = useState('');
  const [novoValor, setNovoValor] = useState('');

  // Estados para o Modal de Editar/Eliminar item selecionado
  const [itemSelecionado, setItemSelecionado] = useState<InfoEmpresa | null>(null);
  const [modalDetalhesAberto, setModalDetalhesAberto] = useState(false);
  
  // Estados temporários para edição
  const [editCategoria, setEditCategoria] = useState<typeof CATEGORIAS[number]>('Logo');
  const [editTitulo, setEditTitulo] = useState('');
  const [editValor, setEditValor] = useState('');

  // Função para adicionar novo dado da empresa
  const handleAdicionarDado = () => {
    if (!novoTitulo.trim() || !novoValor.trim()) return;
    
    const novoItem: InfoEmpresa = {
      id: Date.now().toString(),
      categoria: novaCategoria,
      titulo: novoTitulo.trim(),
      valor: novoValor.trim(),
    };

    setDadosEmpresa([novoItem, ...dadosEmpresa]);
    setNovoTitulo('');
    setNovoValor('');
    setModalAdicionarAberto(false);
  };

  // Abrir detalhes/edição de um item existente
  const abrirDetalhesItem = (item: InfoEmpresa) => {
    setItemSelecionado(item);
    setEditCategoria(item.categoria);
    setEditTitulo(item.titulo);
    setEditValor(item.valor);
    setModalDetalhesAberto(true);
  };

  // Guardar alterações (Editar)
  const handleAtualizarDado = () => {
    if (!itemSelecionado || !editTitulo.trim() || !editValor.trim()) return;

    setDadosEmpresa(
      dadosEmpresa.map((d) =>
        d.id === itemSelecionado.id
          ? { ...d, categoria: editCategoria, titulo: editTitulo.trim(), valor: editValor.trim() }
          : d
      )
    );
    setModalDetalhesAberto(false);
  };

  // Eliminar dado
  const handleEliminarDado = () => {
    if (!itemSelecionado) return;
    setDadosEmpresa(dadosEmpresa.filter((d) => d.id !== itemSelecionado.id));
    setModalDetalhesAberto(false);
  };

  // Obter ícone correspondente à categoria
  const getIconeCategoria = (categoria: string) => {
    switch (categoria) {
      case 'Nome':
        return Building2;
      case 'NIF':
        return FileText;
      case 'Endereço':
        return MapPin;
      case 'Contacto':
        return Phone;
      case 'Email':
        return Mail;
      case 'Logo':
        return ImageIcon;
      default:
        return Share2;
    }
  };

  return (
    <View className="flex-1 px-4 pt-4">
      {/* Cabeçalho e Botão de Adicionar */}
      <View className="mb-6 flex-row items-center justify-between">
        <View>
          <Text className="text-2xl font-black text-foreground">
            Dados da Empresa
          </Text>
          <Text className="text-xs text-muted-foreground mt-1">
            {dadosEmpresa.length} registos configurados
          </Text>
        </View>

        {/* Diálogo para Adicionar Nova Informação */}
        <AlertDialog open={modalAdicionarAberto} onOpenChange={setModalAdicionarAberto}>
          <AlertDialogTrigger asChild>
            <TouchableOpacity
              activeOpacity={0.8}
              className="flex-row items-center px-4 py-3 rounded-2xl shadow-md"
              style={{ backgroundColor: Color }}
            >
              <Plus size={18} color="white" />
              <Text className="text-white font-bold text-sm ml-2">Novo Campo</Text>
            </TouchableOpacity>
          </AlertDialogTrigger>

          <AlertDialogContent className="w-[90%] rounded-3xl p-6 bg-card border border-border">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-xl font-black text-foreground">
                Adicionar Informação
              </AlertDialogTitle>
              <AlertDialogDescription className="text-xs text-muted-foreground mt-1">
                Insira uma nova especificação ou detalhe corporativo da empresa.
              </AlertDialogDescription>
            </AlertDialogHeader>

            {/* Formulário de Adição */}
            <View className="my-4 gap-4">
              <View>
                <Text className="text-xs font-bold text-muted-foreground mb-2">CATEGORIA</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
                  {CATEGORIAS.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      onPress={() => setNovaCategoria(cat)}
                      className={`px-3 py-2 rounded-xl border ${
                        novaCategoria === cat ? 'border-primary bg-primary/10' : 'border-border'
                      }`}
                    >
                      <Text className={`text-xs font-bold ${novaCategoria === cat ? 'text-primary' : 'text-muted-foreground'}`}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View>
                <Text className="text-xs font-bold text-muted-foreground mb-1">TÍTULO / CAMPO</Text>
                <TextInput
                  placeholder="Ex: Logótipo, Instagram..."
                  placeholderTextColor="#888"
                  value={novoTitulo}
                  onChangeText={setNovoTitulo}
                  className="bg-muted/50 border border-border rounded-xl p-3 text-foreground font-semibold"
                />
              </View>

              <View>
                <Text className="text-xs font-bold text-muted-foreground mb-1">VALOR / CONTEÚDO</Text>
                <TextInput
                  placeholder="Ex: Insira o link ou ficheiro..."
                  placeholderTextColor="#888"
                  value={novoValor}
                  onChangeText={setNovoValor}
                  className="bg-muted/50 border border-border rounded-xl p-3 text-foreground"
                />
              </View>
            </View>

            <AlertDialogFooter className="flex-row justify-end gap-2">
              <AlertDialogCancel className="rounded-xl px-4 py-3 border border-border">
                <Text className="text-muted-foreground font-bold">Cancelar</Text>
              </AlertDialogCancel>
              <AlertDialogAction
                onPress={handleAdicionarDado}
                className="rounded-xl px-5 py-3"
                style={{ backgroundColor: Color }}
              >
                <Text className="text-white font-bold">Registar</Text>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </View>

      {/* Lista de Dados em FlatList de 2 Colunas */}
      <FlatList
        data={dadosEmpresa}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
        columnWrapperStyle={{
          justifyContent: 'space-between',
          marginBottom: 14,
        }}
        renderItem={({ item }) => {
          const IconComponent = getIconeCategoria(item.categoria);

          return (
            <View className="w-[48%]">
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => abrirDetalhesItem(item)}
                className="flex-1"
              >
                <Card className="flex-1 justify-between border-border/60 p-1">
                  <CardHeader className="pb-2">
                    <View
                      className="w-12 h-12 rounded-2xl items-center justify-center mb-2"
                      style={{ backgroundColor: Color + '15' }}
                    >
                      <IconComponent size={24} color={Color} />
                    </View>
                    <CardTitle className="text-sm font-bold text-foreground" numberOfLines={1}>
                      {item.titulo}
                    </CardTitle>
                    <Text className="text-xs font-semibold text-primary mt-0.5">
                      {item.categoria}
                    </Text>
                  </CardHeader>
                  <CardContent className="pt-0 pb-3">
                    <CardDescription className="text-[11px] leading-4 text-muted-foreground font-medium" numberOfLines={2}>
                      {item.valor}
                    </CardDescription>
                  </CardContent>
                </Card>
              </TouchableOpacity>
            </View>
          );
        }}
      />

      {/* Modal de Detalhes / Edição / Eliminação de Dado Individual */}
      <AlertDialog open={modalDetalhesAberto} onOpenChange={setModalDetalhesAberto}>
        <AlertDialogContent className="w-[90%] rounded-3xl p-6 bg-card border border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-black text-foreground">
              Gerir Informação
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground mt-1">
              Edite os detalhes da empresa ou remova este campo.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* Campos Editáveis */}
          <View className="my-4 gap-4">
            <View>
              <Text className="text-xs font-bold text-muted-foreground mb-2">CATEGORIA</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
                {CATEGORIAS.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setEditCategoria(cat)}
                    className={`px-3 py-2 mx-1 rounded-xl border ${
                      editCategoria === cat ? 'border-primary bg-primary/10' : 'border-border'
                    }`}
                  >
                    <Text className={`text-xs font-bold ${editCategoria === cat ? 'text-primary' : 'text-muted-foreground'}`}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View>
              <Text className="text-xs font-bold text-muted-foreground mb-1">TÍTULO</Text>
              <TextInput
                value={editTitulo}
                onChangeText={setEditTitulo}
                className="bg-muted/50 border border-border rounded-xl p-3 text-foreground font-semibold"
              />
            </View>

            <View>
              <Text className="text-xs font-bold text-muted-foreground mb-1">VALOR</Text>
              <TextInput
                value={editValor}
                onChangeText={setEditValor}
                className="bg-muted/50 border border-border rounded-xl p-3 text-foreground"
              />
            </View>
          </View>

          <AlertDialogFooter className="flex-row justify-between items-center mt-2">
            <TouchableOpacity
              onPress={handleEliminarDado}
              className="flex-row items-center px-4 py-3 bg-red-500/10 rounded-xl"
            >
              <Trash2 size={16} color="#ef4444" />
              <Text className="text-red-500 font-bold text-xs ml-1.5">Eliminar</Text>
            </TouchableOpacity>

            <View className="flex-row gap-2">
              <AlertDialogCancel className="rounded-xl px-3 py-2.5 border border-border">
                <Text className="text-xs font-bold text-muted-foreground">Cancelar</Text>
              </AlertDialogCancel>
              
              <AlertDialogAction
                onPress={handleAtualizarDado}
                className="rounded-xl px-4 py-2.5"
                style={{ backgroundColor: Color }}
              >
                <Text className="text-white text-xs font-bold">Salvar</Text>
              </AlertDialogAction>
            </View>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}