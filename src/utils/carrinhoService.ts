import { ItemCarrinho } from '@/constants/interfaces';
import { supabase } from '@/utils/supabase';
import { pedidoService } from './pedidoService';

interface PedidoDoCarrinho {
    latitude?: number | null;
    longitude?: number | null;
    detalhes?: string;
    user_id: string;
    estabelecimento: string | number;
    carrinho_id: string | number;
}

export const carrinhoService = {

    async criarPedidoDoCarrinho({ carrinho_id, latitude, longitude, detalhes, user_id, estabelecimento }: PedidoDoCarrinho): Promise<any> {
        const payload: any = {
            user_id,
            estabelecimento,
            carrinho: Number(carrinho_id),
            detalhes: detalhes || null,
            resolvido: false,
        };

        if (latitude !== undefined && latitude !== null && longitude !== undefined && longitude !== null) {
            payload.latitude = latitude;
            payload.longitude = longitude;
            payload.geo = `POINT(${longitude} ${latitude})`;
        }

        const { data, error } = await supabase
            .from('pedido')
            .insert(payload)
            .select()
            .single();

        if (error) {
            console.log('Erro ao inserir pedido:', error);
            throw new Error(error.message || 'Não foi possível finalizar o pedido.');
        }

        await pedidoService.notificacaoEstabelecimento({id:estabelecimento.toString(), titulo:'Novo pedido', mensagem:'O seu estabelecimento recebeu um novo pedido. Vá ver!'})

        return data;
    },
    
    // Buscar itens do carrinho
    async buscarItens(carrinhoId: string): Promise<ItemCarrinho[]> {
        const { data, error } = await supabase
            .from('itens_carrinho')
            .select(`
                id,
                carrinho,
                quantidade,
                total,
                user_id,
                tipo,
                created_at,
                subitem:subitem (
                    id,
                    preco,
                    tipo_atendimento,
                    item:item (
                        nome,
                        imagem
                    )
                )
            `)
            .eq('carrinho', carrinhoId);

        if (error) {
            console.log('Erro ao buscar itens do carrinho:', error);
            throw new Error('Não foi possível carregar os itens.');
        }

        return (data as unknown as ItemCarrinho[]) || [];
    },

    // Atualizar quantidade e total no servidor
    async atualizarQuantidade(itemId: string, quantidade: number, total: number): Promise<void> {
        const { error } = await supabase
            .from('itens_carrinho')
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
            .from('itens_carrinho')
            .delete()
            .eq('id', itemId);

        if (error) {
            console.log('Erro ao remover item:', error);
            throw new Error('Não foi possível remover o item.');
        }
    }
};