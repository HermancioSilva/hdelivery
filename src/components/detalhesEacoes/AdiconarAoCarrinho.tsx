import { useGlobalAlert } from '@/providers/AlertProvider';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/utils/supabase';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { CustomButton } from '../ui/custom-button';
import { Text } from '../ui/text';
import { DetalheItensProps } from './PedirItem';

const AdiconarAoCarrinho = ({ SubItem }: DetalheItensProps) => {
    const { user } = useAuth();
    const { showAlert } = useGlobalAlert();
    const [carrinho, setCarrinho] = useState<any[] | null>(null);
    const [carrinhosDaLoja, setCarrinhosDaLoja] = useState<any[] | null>(null);
    const [loading, setLoading] = useState(false);
    const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

    if (!SubItem) return null;
    
    const VerificaCarrinho = async () => {
        // 1. Verifica onde este item específico já está
        const { data: itens, error: erroItens } = await supabase.from('itens_carrinho')
            .select('id, quantidade, total, carrinho')
            .eq('user_id', user?.id)
            .eq('estabelecimento', SubItem.estabelecimento?.id)
            .eq('subitem', SubItem.id);
    
        if (erroItens) {
            console.log('Erro ao verificar carrinho:', erroItens);
            return;
        }
        setCarrinho(itens);

        // 2. Busca todos os carrinhos existentes nesta loja para sabermos os números/IDs disponíveis
        const { data: carrinhos, error: erroCarrinhos } = await supabase.from('carrinho_user')
            .select('id')
            .eq('user_id', user?.id)
            .eq('estabelecimento', SubItem.estabelecimento?.id);

        if (erroCarrinhos) {
            console.log('Erro ao buscar carrinhos da loja:', erroCarrinhos);
            return;
        }
        setCarrinhosDaLoja(carrinhos);
    };

    const criarCarrinhoEAdicionar = async (carrinhoIdExistente?: string) => {
        if (loading) return;
        setLoading(true);

        try {
            let targetCarrinhoId = carrinhoIdExistente;

            // Se não passou um ID existente, cria um novo carrinho
            if (!targetCarrinhoId) {
                const { data: novoCarrinho, error: erroCriacao } = await supabase.from('carrinho_user')
                    .insert({
                        user_id: user?.id,
                        estabelecimento: SubItem.estabelecimento?.id,
                        tipo: SubItem.item.tipo,
                    })
                    .select('*')
                    .single();

                if (erroCriacao || !novoCarrinho) {
                    showAlert({ title: 'Erro', message: 'Não foi possível criar um novo carrinho.' });
                    return;
                }
                targetCarrinhoId = novoCarrinho.id;
            }

            // Adiciona o item ao carrinho (seja novo ou existente)
            const { error } = await supabase.from('itens_carrinho')
                .insert({
                    subitem: SubItem.id,
                    quantidade: 1,
                    estabelecimento: SubItem.estabelecimento?.id,
                    total: SubItem.preco,
                    user_id: user?.id,
                    tipo: SubItem.item.tipo,
                    carrinho: targetCarrinhoId
                });

            if (error) {
                showAlert({ title: 'Erro ao adicionar', message: 'Por favor, tente novamente.' });
            } else {
                showAlert({ 
                    title: 'Sucesso!', 
                    message: carrinhoIdExistente ? 'Item adicionado ao carrinho existente.' : 'Novo carrinho criado e item adicionado.' 
                });
            }
        } catch (error) {
            console.log('Erro ao adicionar item:', error);
        } finally {
            setLoading(false);
            VerificaCarrinho();
        }
    };

    const removerDoCarrinho = async (id: string) => {
        setActionLoadingId(id);
        try {
            const { error } = await supabase.from('itens_carrinho')
                .delete()
                .eq('id', id);

            if (error) {
                showAlert({ title: 'Erro ao remover', message: 'Por favor, tente novamente.' });
            } else {
                showAlert({ title: 'Item removido', message: 'O item foi retirado deste carrinho.' });
            }
        } catch (error) {
            console.log('Erro ao remover item:', error);
        } finally {
            setActionLoadingId(null);
            VerificaCarrinho();
        }
    };

    useEffect(() => {
        VerificaCarrinho();
    }, [user?.id]);

    const temCarrinhosNaLoja = carrinhosDaLoja && carrinhosDaLoja.length > 0;

    return (
        <View className="gap-4 w-full">
            {/* Se já existem carrinhos na loja, mostra a opção de adicionar a um deles pelo número */}
            {temCarrinhosNaLoja && (
                <View className="gap-2">
                    <Text className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Adicionar a um carrinho existente:
                    </Text>
                    {carrinhosDaLoja.map((carrinhoItem, index) => {
                        const numeroCarrinho = index + 1;
                        const itemNoCarrinho = carrinho?.find(i => i.carrinho === carrinhoItem.id);

                        return (
                            <View 
                                key={carrinhoItem.id} 
                            >
                                <Text className="font-medium text-sm text-foreground">
                                    Carrinho #{carrinhoItem.id}
                                </Text>

                                {itemNoCarrinho ? (
                                    <CustomButton 
                                        title="Remover" 
                                        style={{ backgroundColor: '#ef4444', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 }} 
                                        textStyle={{ color: '#fff', fontSize: 12, fontWeight: '600' }}
                                        onPress={() => removerDoCarrinho(itemNoCarrinho.id)}
                                        loading={actionLoadingId === itemNoCarrinho.id}
                                    />
                                ) : (
                                    <CustomButton 
                                        title={`Adicionar ao Carrinho #${carrinhoItem.id}`} 
                                        style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 }} 
                                        textStyle={{ fontSize: 12, fontWeight: '600' }}
                                        onPress={() => criarCarrinhoEAdicionar(carrinhoItem.id)}
                                        loading={loading}
                                    />
                                )}
                            </View>
                        );
                    })}
                </View>
            )}

            {/* Botão para criar um novo carrinho separado */}
            <CustomButton 
                title={temCarrinhosNaLoja ? "Criar novo carrinho separado" : "Adicionar ao carrinho"} 
                onPress={() => criarCarrinhoEAdicionar()}
                loading={loading}
            />
        </View>
    );
};

export default AdiconarAoCarrinho;