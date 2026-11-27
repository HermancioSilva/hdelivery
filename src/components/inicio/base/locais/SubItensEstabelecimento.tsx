import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/utils/supabase";
import Feather from "@expo/vector-icons/Feather";
import { useQuery } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import Items from "../produtosServicos/Items";

interface Props {
  estabelecimentoId: string;
  nome: string | null;
}

interface ItemLocal {
  id: string;
  title: string;
  description: string;
  price: number;
  thumbnail: string;
  category: string;
  estabelecimento: string;
  tipo: "produto" | "servico";
}

type Ordenacao = "relevancia" | "menor_preco" | "maior_preco" | "nome_az";

async function fetchSubItens(estabelecimentoId: string) {
  const { data, error } = await supabase
    .from("subitens")
    .select(`
      *,
      item(
        id,
        nome,
        descricao,
        imagem,
        tipo,
        categoria
      )
    `)
    .eq("estabelecimento", estabelecimentoId);

  if (error) {
    throw error;
  }

  const listaProdutos: ItemLocal[] = [];
  const listaServicos: ItemLocal[] = [];

  (data || []).forEach((sub: any) => {
    const tipoTratado = String(sub.item?.tipo || "").toLowerCase().trim();
    const eServico = tipoTratado.includes("serv");

    const itemFormatado: ItemLocal = {
      id: sub.id,
      title: sub.item?.nome || "",
      description: sub.item?.descricao || "",
      price: Number(sub.preco) || 0,
      thumbnail: sub.item?.imagem || "",
      category: (sub.item?.categoria || "Geral").trim(),
      estabelecimento: sub.estabelecimento?.nome || "",
      tipo: eServico ? "servico" : "produto",
    };

    if (eServico) {
      listaServicos.push(itemFormatado);
    } else {
      listaProdutos.push(itemFormatado);
    }
  });

  return { produtos: listaProdutos, servicos: listaServicos };
}

export default function SubItensEstabelecimento({ estabelecimentoId, nome }: Props) {
  // Controle da Aba Selecionada ("produto" ou "servico")
  const [tabAtiva, setTabAtiva] = useState<string>("produto");

  // Filtros
  const [busca, setBusca] = useState("");
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string>("todos");
  const [ordenacao, setOrdenacao] = useState<Ordenacao>("relevancia");
  const [precoMin, setPrecoMin] = useState<string>("");
  const [precoMax, setPrecoMax] = useState<string>("");
  const [mostrarFiltroPreco, setMostrarFiltroPreco] = useState(false);

  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const placeholderColor = isDark ? "#9CA3AF" : "#6B7280";

  // Busca de dados com TanStack Query (gerencia cache e re-fetches automaticamente)
  const { data, isLoading, isError } = useQuery({
    queryKey: ["subitens", "estabelecimento", estabelecimentoId],
    queryFn: () => fetchSubItens(estabelecimentoId),
    enabled: !!estabelecimentoId,
    staleTime: 1000 * 60 * 5, // Considera o cache fresco por 5 minutos
  });

  const produtos = data?.produtos || [];
  const servicos = data?.servicos || [];

  const listaAtual = tabAtiva === "produto" ? produtos : servicos;

  const categoriasDisponiveis = useMemo(() => {
    const cats = listaAtual.map((i) => i.category).filter(Boolean);
    return ["todos", ...Array.from(new Set(cats))];
  }, [listaAtual]);

  const itensFiltrados = useMemo(() => {
    const min = precoMin !== "" ? parseFloat(precoMin) : 0;
    const max = precoMax !== "" ? parseFloat(precoMax) : Infinity;
    const termoBusca = busca.toLowerCase().trim();

    return listaAtual
      .filter((item) => {
        const atendeTexto =
          termoBusca === "" ||
          item.title.toLowerCase().includes(termoBusca) ||
          item.description.toLowerCase().includes(termoBusca);

        const atendeCategoria =
          categoriaSelecionada === "todos" ||
          item.category.toLowerCase() === categoriaSelecionada.toLowerCase();

        const atendePreco = item.price >= min && item.price <= max;

        return atendeTexto && atendeCategoria && atendePreco;
      })
      .sort((a, b) => {
        if (ordenacao === "menor_preco") return a.price - b.price;
        if (ordenacao === "maior_preco") return b.price - a.price;
        if (ordenacao === "nome_az") return a.title.localeCompare(b.title);
        return 0;
      });
  }, [listaAtual, busca, categoriaSelecionada, precoMin, precoMax, ordenacao]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center py-12">
        <ActivityIndicator className="text-primary" size="large" />
      </View>
    );
  }

  if (isError || (produtos.length === 0 && servicos.length === 0)) {
    return (
      <View className="flex-1 items-center justify-center py-10">
        <Text className="text-xs text-muted-foreground">
          Nenhum produto ou serviço encontrado para este estabelecimento.
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 px-2 pt-2">
      <Stack.Screen options={{ title: nome || "Estabelecimento" }} />

      <Tabs
        value={tabAtiva}
        onValueChange={(v) => {
          setTabAtiva(v);
          setCategoriaSelecionada("todos");
        }}
        className="flex-1"
      >
        {/* ÁREA FIXA SUPERIOR: BARRA DE FILTROS E PESQUISA */}
        <View className="gap-2 mb-3">
          {/* SELETOR DE ABAS */}
          <TabsList className="flex-row w-full h-10 bg-slate-100 dark:bg-zinc-800 p-1 rounded-xl">
            <TabsTrigger value="produto" className="flex-1 py-2 items-center rounded-lg">
              <Text
                className={`text-xs font-semibold ${
                  tabAtiva === "produto"
                    ? "text-primary font-bold"
                    : "text-slate-500 dark:text-zinc-400"
                }`}
              >
                Produtos ({produtos.length})
              </Text>
            </TabsTrigger>
            <TabsTrigger value="servico" className="flex-1 py-2 items-center rounded-lg">
              <Text
                className={`text-xs font-semibold ${
                  tabAtiva === "servico"
                    ? "text-primary font-bold"
                    : "text-slate-500 dark:text-zinc-400"
                }`}
              >
                Serviços ({servicos.length})
              </Text>
            </TabsTrigger>
          </TabsList>

          {/* BARRA DE PESQUISA & BOTÃO DE FILTRO DE PREÇO */}
          <View className="flex-row items-center gap-2">
            <View className="flex-1 flex-row items-center bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 h-11">
              <Feather name="search" size={18} color={placeholderColor} />
              <TextInput
                className="flex-1 ml-2 text-sm text-slate-900 dark:text-white font-medium"
                placeholder={`Pesquisar em ${tabAtiva === "produto" ? "produtos" : "serviços"}...`}
                placeholderTextColor={placeholderColor}
                value={busca}
                onChangeText={setBusca}
              />
              {busca.length > 0 && (
                <TouchableOpacity onPress={() => setBusca("")}>
                  <Feather name="x-circle" size={18} color={placeholderColor} />
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              onPress={() => setMostrarFiltroPreco(!mostrarFiltroPreco)}
              className={`h-11 w-11 items-center justify-center rounded-xl border ${
                mostrarFiltroPreco || precoMin || precoMax
                  ? "bg-primary border-primary"
                  : "bg-slate-100 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700"
              }`}
            >
              <Feather
                name="sliders"
                size={18}
                color={mostrarFiltroPreco || precoMin || precoMax ? "#FFFFFF" : placeholderColor}
              />
            </TouchableOpacity>
          </View>

          {/* PAINEL DE FAIXA DE PREÇO */}
          {mostrarFiltroPreco && (
            <View className="bg-slate-100 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700/80 rounded-xl p-3 gap-2">
              <Text className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                Faixa de Preço (Kz)
              </Text>
              <View className="flex-row items-center gap-2">
                <TextInput
                  className="flex-1 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-lg px-3 h-9 text-xs text-slate-900 dark:text-white"
                  placeholder="Mínimo"
                  placeholderTextColor={placeholderColor}
                  keyboardType="numeric"
                  value={precoMin}
                  onChangeText={setPrecoMin}
                />
                <Text className="text-slate-400 font-bold">-</Text>
                <TextInput
                  className="flex-1 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-lg px-3 h-9 text-xs text-slate-900 dark:text-white"
                  placeholder="Máximo"
                  placeholderTextColor={placeholderColor}
                  keyboardType="numeric"
                  value={precoMax}
                  onChangeText={setPrecoMax}
                />
              </View>
            </View>
          )}

          {/* FILTRO DE CATEGORIAS */}
          {categoriasDisponiveis.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
              {categoriasDisponiveis.map((cat) => {
                const selecionada = categoriaSelecionada.toLowerCase() === cat.toLowerCase();
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setCategoriaSelecionada(cat)}
                    className={`px-3.5 py-1.5 rounded-full border ${
                      selecionada
                        ? "bg-primary border-primary"
                        : "bg-slate-100 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700"
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold capitalize ${
                        selecionada ? "text-white" : "text-slate-600 dark:text-zinc-300"
                      }`}
                    >
                      {cat === "todos" ? "Todas Categorias" : cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          {/* OPÇÕES DE ORDENAÇÃO */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
            {[
              { key: "relevancia", label: "Relevância" },
              { key: "menor_preco", label: "Menor Preço" },
              { key: "maior_preco", label: "Maior Preço" },
              { key: "nome_az", label: "Nome A-Z" },
            ].map((item) => {
              const ativo = ordenacao === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  onPress={() => setOrdenacao(item.key as Ordenacao)}
                  className={`px-3 py-1 rounded-lg border ${
                    ativo
                      ? "bg-primary/10 border-primary"
                      : "bg-transparent border-slate-200 dark:border-zinc-800"
                  }`}
                >
                  <Text
                    className={`text-[11px] font-medium ${
                      ativo ? "text-primary font-bold" : "text-slate-500 dark:text-zinc-400"
                    }`}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ÁREA FLEXÍVEL: LISTA DOS PRODUTOS / SERVIÇOS */}
        <TabsContent value="produto" className="flex-1 mt-0">
          {itensFiltrados.length > 0 ? (
            <View className="flex-1">
              <Items Produtos={itensFiltrados} horizontal={false} caminho="/ItensDetalhe" />
            </View>
          ) : (
            <View className="flex-1 items-center justify-center gap-1">
              <Feather name="search" size={24} color={placeholderColor} />
              <Text className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
                Nenhum produto encontrado.
              </Text>
            </View>
          )}
        </TabsContent>

        <TabsContent value="servico" className="flex-1 mt-0">
          {itensFiltrados.length > 0 ? (
            <View className="flex-1">
              <Items Produtos={itensFiltrados} horizontal={false} caminho="/ItensDetalhe" />
            </View>
          ) : (
            <View className="flex-1 items-center justify-center gap-1">
              <Feather name="search" size={24} color={placeholderColor} />
              <Text className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
                Nenhum serviço encontrado.
              </Text>
            </View>
          )}
        </TabsContent>
      </Tabs>
    </View>
  );
}