import { Text } from '@/components/ui/text';
import { ItemCarrinho } from '@/constants/interfaces';
import { Color } from '@/constants/styles';
import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { ActivityIndicator, TouchableOpacity, View, useColorScheme } from 'react-native';
import Imagem from '../inicio/outros/Imagem';

interface CarrinhoItemCardProps {
    item: ItemCarrinho;
    isActionLoading: boolean;
    onQuantidadeChange: (item: ItemCarrinho, novaQuantidade: number) => void;
    onRemover: (itemId: string) => void;
}

export const CarrinhoItemCard: React.FC<CarrinhoItemCardProps> = ({item,isActionLoading,onQuantidadeChange,onRemover,}) => {
    
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    
    const subitemInfo = item.subitem as any;
    const nomeItem = subitemInfo?.item?.nome || 'Produto';
    const imagemItem = subitemInfo?.item?.imagem;
    const precoUnitario = subitemInfo?.preco || (item.total / item.quantidade);
    const isProduto = item.tipo === 'produto';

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
                        {item.tipo}
                    </Text>
                </View>
            </View>

            {/* LINHA SEPARADORA SUTIL */}
            <View className="h-[1px] bg-border w-full" />

            {/* PARTE DE BAIXO: Preços, Quantidade e Remover */}
            <View className="flex-row items-center justify-between">
                <View className="gap-0.5">
                    <Text className="text-[11px] text-muted-foreground dark:text-white">
                        Preço un: {precoUnitario.toFixed(2)} Kz
                    </Text>
                    <Text className="text-xs text-muted-foreground dark:text-white">Total do item</Text>
                    <Text className="text-base text-primary font-bold">
                        {item.total.toFixed(2)} Kz
                    </Text>
                </View>

                <View className="flex-row items-center gap-3">
                    {/* Controles de Quantidade (Apenas se for produto) */}
                    {isProduto && (
                        <View className="flex-row items-center gap-2 px-3 py-1.5 rounded-2xl border border-border">
                            {isActionLoading ? (
                                <ActivityIndicator size="small" color="#2563eb" />
                            ) : (
                                <>
                                    <TouchableOpacity 
                                        onPress={handleDiminuir}
                                        className="w-9 h-9 rounded-xl items-center justify-center border border-border"
                                    >
                                        <Ionicons color={isDark?'white':'gray'} name="remove" size={16} className="dark:text-white" />
                                    </TouchableOpacity>

                                    <Text className="font-bold text-base min-w-[24px] text-center text-foreground dark:text-white">
                                        {item.quantidade}
                                    </Text>

                                    <TouchableOpacity 
                                        onPress={handleAumentar}
                                        className="w-9 h-9 rounded-xl items-center justify-center border border-border"
                                    >
                                        <Ionicons color={isDark?'white':'gray'} name="add" size={16} className="dark:text-white" />
                                    </TouchableOpacity>
                                </>
                            )}
                        </View>
                    )}

                    {/* Botão de Remover */}
                    <TouchableOpacity 
                        onPress={handleRemoverClick}
                        disabled={isActionLoading}
                        className="w-11 h-11 rounded-full items-center justify-center bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900"
                    >
                        {isActionLoading ? (
                            <ActivityIndicator size="small" color={Color} />
                        ) : (
                            <Ionicons name="trash-outline" size={20} color="#ef4444" />
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};