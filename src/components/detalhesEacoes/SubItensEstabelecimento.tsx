import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/utils/supabase";
import Feather from "@expo/vector-icons/Feather";
import { useQuery } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Text,
  useColorScheme,
  View
} from "react-native";

import Items from "@/components/inicio/base/produtosServicos/Items";

interface Props {
  estabelecimentoId: string;
  nome: string | null;
  id: string;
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

async function fetchSubItens({ estabelecimentoId, id, limite }: { estabelecimentoId: string; id: string , limite:number}) {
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
    .eq("estabelecimento", estabelecimentoId)
    .neq("id", id)
    .limit(limite)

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

export default function SubItensEstabelecimento({ estabelecimentoId, nome, id }: Props) {

  const [tabAtiva, setTabAtiva] = useState<string>("produto");

  // Filtros
  const [busca, setBusca] = useState("");
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string>("todos");
  const [ordenacao, setOrdenacao] = useState<Ordenacao>("relevancia");
  const [precoMin, setPrecoMin] = useState<string>("");
  const [precoMax, setPrecoMax] = useState<string>("");

  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const placeholderColor = isDark ? "#9CA3AF" : "#6B7280";

  // Busca de dados com TanStack Query (gerencia cache e re-fetches automaticamente)
  const { data, isLoading, isError } = useQuery({
    queryKey: ["subitens", "estabelecimento", estabelecimentoId],
    queryFn: () => fetchSubItens({ estabelecimentoId, id, limite:10 }),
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
          Mais Nenhum produto ou serviço encontrado para este estabelecimento.
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 px-2 pt-2">
      <Stack.Screen options={{ title: nome || "Estabelecimento" }} />

      <View className="flex-1 items-center justify-center py-4">
        <Text className="text-xl font-bold text-primary dark:text-white">
          Outros itens
        </Text>
      </View>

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
                    ? "text-white font-bold"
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
                    ? "text-white font-bold"
                    : "text-slate-500 dark:text-zinc-400"
                }`}
              >
                Serviços ({servicos.length})
              </Text>
            </TabsTrigger>
          </TabsList>
        </View>

        {/* ÁREA FLEXÍVEL: LISTA DOS PRODUTOS / SERVIÇOS */}
        <TabsContent value="produto" className="flex-1 mt-0">
          {itensFiltrados.length > 0 ? (
            <View className="flex-1">
              <Items Produtos={itensFiltrados} horizontal={true} caminho="/ItensDetalhe" />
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
              <Items Produtos={itensFiltrados} horizontal={true} caminho="/ItensDetalhe" />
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