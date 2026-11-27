import SeletorLocalizacao, { ItemLocalizacao } from '@/components/inicio/outros/SeletorLocalizacao';
import { CustomButton } from '@/components/ui/custom-button';
import { Text } from '@/components/ui/text';
import { useGlobalAlert } from '@/providers/AlertProvider';
import { useAuth } from '@/providers/AuthProvider';
import { carrinhoService } from '@/utils/carrinhoService';
import React, { useEffect, useState } from 'react';
import { TextInput, View } from 'react-native';

interface CarrinhoFooterProps {
    valorTotalGeral: number;
    carrinho_id: string; 
    estabelecimento_id: string;
}

export const CarrinhoFooter: React.FC<CarrinhoFooterProps> = ({valorTotalGeral,carrinho_id,estabelecimento_id}) => {

    const {user}=useAuth()
    const { showAlert } = useGlobalAlert();
    const [localizacaoSelecionada, setLocalizacaoSelecionada] = useState<ItemLocalizacao | null>(null);
    const [detalhesPedido, setDetalhesPedido] = useState('');


     const pedir=async () => {

        try {
            const { data, error } = await carrinhoService.criarPedidoDoCarrinho({
                carrinho_id: carrinho_id!,
                latitude: localizacaoSelecionada?.latitude || 0,
                longitude: localizacaoSelecionada?.longitude || 0,
                detalhes: detalhesPedido.toString(),
                user_id: user?.id.toString() || '',
                estabelecimento: estabelecimento_id.toString() || ''
            });
            if(error){
                throw new Error(error.message || 'Não foi possível finalizar o pedido.');
            }else{
                showAlert({ title: 'Sucesso!', message: 'O seu pedido foi enviado com sucesso.' });
                setLocalizacaoSelecionada(null);
                setDetalhesPedido('');
                
            }  

        } catch (error) {
            showAlert({ title: 'Erro', message: 'Não foi possível finalizar o pedido.' });
            console.log('Erro ao finalizar pedido:', error);
        }finally {
            
        }
    }

    const efetivarCompra = () => {

         if(!localizacaoSelecionada?.latitude || !localizacaoSelecionada?.longitude){
            showAlert({ title: 'Erro', message: 'Por favor, selecione uma localização para entrega.' });
            return
        }

        showAlert({
            title: 'Efetivar Compra',
            message: `Deseja finalizar o pedido no valor total de ${valorTotalGeral.toFixed(2)} Kz?`,
            textConfirm: 'Confirmar',
            onConfirm: () => {
                pedir();
            }
        });
    };

    useEffect(()=>{
        console.log({
                carrinho_id: carrinho_id!,
                latitude: localizacaoSelecionada?.latitude || 0,
                longitude: localizacaoSelecionada?.longitude || 0,
                detalhes: detalhesPedido.toString(),
                user_id: user?.id.toString() || '',
                estabelecimento: estabelecimento_id.toString() || ''
            });
    })

    return (
        <View className="mt-4 gap-4 pt-4 border-t border-border">
            <View className="rounded-[30px] border border-border p-5 flex-row items-center justify-between">
                <Text className="font-bold text-base text-muted-foreground dark:text-white">
                    Total a Pagar
                </Text>
                <Text className="font-black text-xl text-primary">
                    {valorTotalGeral.toFixed(2)} Kz
                </Text>
            </View>
            <SeletorLocalizacao onLocalizacaoSelecionada={setLocalizacaoSelecionada} />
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
            
            <CustomButton 
                title="Pedir Agora" 
                onPress={efetivarCompra}
            />
        </View>
    );
};