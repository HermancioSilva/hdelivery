import { Text } from '@/components/ui/text';
import { PedidoItens, PedidoProps } from '@/constants/interfaces';
import { Color } from '@/constants/styles';
import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { ActivityIndicator, TouchableOpacity, View, useColorScheme } from 'react-native';
import Imagem from '../inicio/outros/Imagem';

interface PedidoItemCardProps {
    quem: 'hd_empresa'| 'entregador'
    pedido?: PedidoProps;
    item: PedidoItens;
    isActionLoading: boolean;
    onQuantidadeChange: (item: PedidoItens, novaQuantidade: number) => void;
    onRemover: (itemId: string) => void;
}

export const PedidoItemCard: React.FC<PedidoItemCardProps> = ({
    item,
    isActionLoading,
    quem,
    pedido,
    onQuantidadeChange,
    onRemover,
}) => {
    const subitemInfo = item.subitem as any;
    const nomeItem = subitemInfo?.item?.nome || 'Produto';
    const imagemItem = subitemInfo?.item?.imagem;
    const precoUnitario = subitemInfo?.preco || (item.total / item.quantidade);
    const isProduto = item.subitem.item.tipo === 'produto';

    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    // Funções internas que tratam a interação do card e retornam para o pai
    const handleAumentar = () => {
        onQuantidadeChange(item, item.quantidade + 1);
    };

    const handleDiminuir = () => {
        onQuantidadeChange(item, item.quantidade - 1);
    };

    const handleRemoverClick = () => {
        onRemover(item.id);
    };

    return (
        <View className="rounded-[30px] border border-border/10 p-4 gap-4">
            {/* PARTE DE CIMA: Imagem e Nome */}
            <View className="flex-row items-center gap-3">
                {imagemItem ? (
                <Imagem r={20}
                        w={60}
                        y={60}
                        c={Color}
                        url={imagemItem} />
                   
                ) : (
                    <View className="w-16 h-16 rounded-2xl border border-border items-center justify-center">
                        <Ionicons name="image-outline" size={24} className="text-muted-foreground" />
                    </View>
                )}

                <View className="flex-1 gap-1">
                    <Text className="font-bold text-base text-foreground dark:text-white" numberOfLines={2}>
                        {nomeItem}
                    </Text>
                    <Text className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">
                        {item.subitem.item.tipo}
                    </Text>
                </View>
            </View>

            {/* LINHA SEPARADORA SUTIL */}
        </View>
    );
};