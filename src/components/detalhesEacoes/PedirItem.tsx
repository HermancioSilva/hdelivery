import SeletorLocalizacao, { ItemLocalizacao } from '@/components/inicio/outros/SeletorLocalizacao';
import { SubItem } from '@/constants/interfaces';
import { useCartStore } from '@/store/useCartStore'; // 👈 Importa o teu store do carrinho
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';

export interface DetalheItensProps {
  SubItem: SubItem;
}

export default function PedirItem({ SubItem }: DetalheItensProps) {
  const [localizacaoSelecionada, setLocalizacaoSelecionada] = useState<ItemLocalizacao | null>(null);
  const [detalhesPedido, setDetalhesPedido] = useState('');
  const [quantidade, setQuantidade] = useState(1);
  
  const adicionarItem = useCartStore((state) => state.adicionarItem);
  const carrinhos = useCartStore((state) => state.carrinhos);

  if (!SubItem) return null;

  const estabelecimentoId = SubItem.estabelecimento?.id;
  const estabelecimentoNome = SubItem.estabelecimento?.nome || 'Estabelecimento';

  const handleAdicionarAoCarrinho = () => {
    if (!estabelecimentoId) return;

    // Verificar se já existem itens de OUTRA loja no carrinho
    const lojasNoCarrinho = Object.keys(carrinhos);
    const outraLojaAtiva = lojasNoCarrinho.find((id) => id !== estabelecimentoId);

    if (outraLojaAtiva) {
      const nomeOutraLoja = carrinhos[outraLojaAtiva].estabelecimentoNome;
      Alert.alert(
        'Carrinho com outra loja',
        `Já tens produtos de "${nomeOutraLoja}" no carrinho. Desejas limpar o carrinho anterior para adicionar itens deste estabelecimento?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { 
            text: 'Sim, limpar e adicionar', 
            style: 'destructive',
            onPress: () => {
              // Limpa os outros carrinhos e adiciona o atual
              useCartStore.setState({ carrinhos: {} });
              executarAdicao();
            }
          }
        ]
      );
      return;
    }

    executarAdicao();
  };

  const executarAdicao = () => {
    adicionarItem(estabelecimentoId, estabelecimentoNome, {
      subitemId: SubItem.id,
      itemId: SubItem.item?.id,
      nome: SubItem.item?.nome || 'Item',
      preco: SubItem.preco,
      quantidade: quantidade,
      detalhes: detalhesPedido.trim(),
    });

    Alert.alert('Sucesso', 'Item adicionado ao carrinho da loja!');
    setDetalhesPedido('');
  };

  return (
    <View className="gap-4">
      {/* Seletor de Localização (caso queiras guardar a morada de entrega associada ao carrinho) */}
      <SeletorLocalizacao onLocalizacaoSelecionada={setLocalizacaoSelecionada} />

      {/* Controlo de Quantidade */}
      <View className="flex-row items-center justify-between bg-muted/20 p-3 rounded-xl border border-border/60">
        <Text className="text-sm text-white font-medium">Quantidade</Text>
        <View className="flex-row items-center gap-4">
          <TouchableOpacity 
            onPress={() => setQuantidade(Math.max(1, quantidade - 1))}
            className="w-8 h-8 rounded-lg bg-muted/50 items-center justify-center"
          >
            <Text className="text-white font-bold">-</Text>
          </TouchableOpacity>
          <Text className="text-white font-bold text-base">{quantidade}</Text>
          <TouchableOpacity 
            onPress={() => setQuantidade(quantidade + 1)}
            className="w-8 h-8 rounded-lg bg-muted/50 items-center justify-center"
          >
            <Text className="text-white font-bold">+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Input para Mais Detalhes do Item */}
      <View className="gap-1.5">
        <Text className="text-xs text-muted-foreground">Observações do item (Opcional):</Text>
        <TextInput
          value={detalhesPedido}
          onChangeText={setDetalhesPedido}
          placeholder="Ex: Sem cebola, trocar por molho extra..."
          placeholderTextColor="#a3a3a3"
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          className="bg-muted/30 border border-border/60 rounded-xl p-3 text-sm text-white min-h-[80px]"
        />
      </View>

      {/* Botão para Adicionar ao Carrinho */}
      <TouchableOpacity 
        onPress={handleAdicionarAoCarrinho}
        className="bg-emerald-600 p-3.5 rounded-xl active:scale-95 flex-row justify-center items-center gap-2"
      >
        <Ionicons name="cart-outline" size={20} color="#fff" />
        <Text className="text-white text-center font-bold text-sm">Adicionar ao Carrinho</Text>
      </TouchableOpacity>
    </View>
  );
}