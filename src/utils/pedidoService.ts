import { sendPushNotification } from '@/components/inicio/topo/notificacao';
import { PedidoItens } from '@/constants/interfaces';
import { supabase } from '@/utils/supabase';

interface PedidoDoCarrinho {
    latitude?: number | null;
    longitude?: number | null;
    detalhes?: string;
    user_id: string;
    estabelecimento: string | number;
    carrinho_id: string | number;
}

const tabela: string = 'pedidoitens';

export const pedidoService = {
    
    

    // Buscar itens do carrinho
    async buscarItens(pedidoId : string): Promise<PedidoItens[]> {
        const { data, error } = await supabase
            .from(tabela)
            .select(`
                id,
                quantidade,
                total,
                user_id(nome, avatar_url,numero),
                created_at,
                estabelecimento,
                subitem:subitem (
                    id,
                    preco,
                    item:item (
                        nome,
                        imagem,
                        tipo
                    )
                )
            `)
            .eq('pedido', pedidoId);

        if (error) {
            console.log('Erro ao buscar itens do carrinho:', error);
            throw new Error('Não foi possível carregar os itens.');
        }

        return (data as unknown as PedidoItens[]) || [];
    },

    // Atualizar quantidade e total no servidor
    async atualizarQuantidade(itemId: string, quantidade: number, total: number): Promise<void> {
        const { error } = await supabase
            .from(tabela)
            .update({ quantidade, total })
            .eq('id', itemId);

        if (error) {
            console.log('Erro ao atualizar quantidade:', error);
            throw new Error('Não foi possível atualizar a quantidade.');
        }
    },

    // Remover item do carrinho
    async removerItem(itemId: string): Promise<void> {
        const { error } = await supabase
            .from(tabela)
            .delete()
            .eq('id', itemId);

        if (error) {
            console.log('Erro ao remover item:', error);
            throw new Error('Não foi possível remover o item.');
        }
    }, 

    async notificacaoEstabelecimento ({id, mensagem, titulo}:{id:string,mensagem:string, titulo:string}){
        let { data, error } = await supabase
        .rpc('buscar_push_tokens_notificacao', {p_estabelecimento_id:id})

        if (error)
            { console.log(error)}
        else {

            for (let i = 0; i < data.length; i++) {
                const e = data[i];
                await sendPushNotification({expoPushToken:e.expo_push_token, is_funcionario:e.is_funcionario,titulo:titulo, receptor:'',mensagem:mensagem, tipo:'pedido'})
                console.log(e)
            }
        }
    }
};