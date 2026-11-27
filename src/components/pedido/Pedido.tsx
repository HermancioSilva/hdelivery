import { Text } from '@/components/ui/text';
import { PedidoItens, PedidoProps } from '@/constants/interfaces';
import { Color } from '@/constants/styles';
import { useGlobalAlert } from '@/providers/AlertProvider';
import { pedidoService } from '@/utils/pedidoService';
import { supabase } from '@/utils/supabase';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { PedidoFooter } from './PedidoFooter';
import Quem from './Quem';
import { CardEstabelecimento } from '../detalhesEacoes/CardEstabelecimento';

export default function Pedido ({id,quem, nome}: {id:string, quem: 'hd_empresa'| 'entregador', nome?:string}) {
    
    const { showAlert } = useGlobalAlert();

    const [pedido, setPedido] = useState<PedidoProps | null>(null);
    const [itens, setItens] = useState<PedidoItens[]>([]);
    const [loading, setLoading] = useState(true);

    const buscarItensCarrinho = async () => {
        if (!id) return;
        setLoading(true);
        try {
            const dados = await pedidoService.buscarItens(id);
            setItens(dados);

        } catch (error) {
            showAlert({ title: 'Erro', message: 'Não foi possível carregar os itens.' });
            console.log('Erro ao carregar itens:', error);
        } finally {
            setLoading(false);
        }
    };

     const fetchPedido = async () => {
                try{
                    const {data,error}=await supabase.from('pedido')
                    .select('*,estabelecimento(id, nome, descricao, endereco, latitude, longitude, visivel,codigo_estab, empresa (id, user_id, nome, logo_url, capa_url))')
                    .eq('id',id)
                    .maybeSingle()
    
                    if (error) {
                        console.log(error)
                    } else {
                        console.log(data.estabelecimento)
                        setPedido(data as any)
                    }
    
                }catch(error){
                    console.log(error)
                };
    
    }

    const atualizar=async()=>{
        fetchPedido()
    }

     useEffect(() => {
            fetchPedido()
        }, [id]);

    useEffect(() => {
        buscarItensCarrinho();
    }, [id]);

    const valorTotalGeral = itens.reduce((acc, curr) => acc + (curr.total || 0), 0);


    if (loading) {
        return (
            <View className="flex-1 items-center justify-center p-4">
                <ActivityIndicator size="large" color={Color} />
            </View>
        );
    }

    return (
        <KeyboardAvoidingView behavior="padding"  style={{maxHeight: '95%', flex: 1}} >
        <ScrollView style={{flex:1, padding: 16, gap: 12, flexGrow: 1 }}>
            {pedido &&
            <View style={{gap:10}} >
            <Text className="text-2xl font-black text-foreground">
                Pedido {pedido.codigo_pedido} {nome? ` ||  ${nome}`:null} 
            </Text>
            <Quem quem={quem} pedido={pedido} />
            {/* {pedido.estabelecimento &&
                <CardEstabelecimento estabelecimento={pedido.estabelecimento}/>
            } */}
            
            <PedidoFooter
                quem={quem}
                valorTotalGeral={valorTotalGeral}
                pedido={pedido}
                onActualizado={atualizar}
            />
            </View>
            
            }
            
        </ScrollView>
        </KeyboardAvoidingView>
    );
};
