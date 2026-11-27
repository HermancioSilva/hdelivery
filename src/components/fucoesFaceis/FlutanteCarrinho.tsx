import { botaoFluanteStilo } from "@/constants/styles";
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/utils/supabase';
import AntDesign from '@expo/vector-icons/AntDesign';
import { router } from "expo-router";
import { useEffect, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Text } from '../ui/text';

export default function FlutuantesCarrinho() {
    const { user } = useAuth();
    const [contador, setContador] = useState<number>(0);

    const buscarContagemInicial = async () => {
        if (!user?.id) return;
        
        try {
            let query = supabase
                .from('carrinho_user')
                .select('id', { count: 'exact', head: true })
                .eq('user_id', user.id);

            const { count, error } = await query;
            if (error) throw error;
            setContador(count || 0);
        } catch (err) {
            console.error('Erro ao buscar contagem inicial:', err);
        }
    };

    useEffect(() => {
        if (!user?.id) return;

        // Executa a busca inicial ao montar o componente
        setTimeout(()=>{
            buscarContagemInicial();
        }, 3000);
        

        // --- CONFIGURAÇÃO DA ESCUTA EM TEMPO REAL (REALTIME) ---
        const canalRealtime = supabase
            .channel('alteracoes_carrinho_global')
            .on(
                'postgres_changes',
                {
                    event: '*', // Escuta INSERT, UPDATE e DELETE
                    schema: 'public',
                    table: 'carrinho_user',
                },
                (payload) => {
                    // Sempre que houver qualquer alteração na tabela, recalcula para o usuário logado
                    buscarContagemInicial();
                }
            )
            .subscribe();

        return () => {
            if (canalRealtime) {
                supabase.removeChannel(canalRealtime);
            }
        };
    }, [user?.id]);

    return (
        <View className="relative p-2 active:opacity-75">
            {contador > 0 && (
                <View className="absolute -top-0.2 -right-0.5 bg-primary min-w-[18px] h-[18px] rounded-full flex-row justify-center items-center px-1 border border-background">
                    <Text className="text-[10px] font-black text-white text-center">
                        {contador}
                    </Text>
                </View>
            )}
            <TouchableOpacity 
                onPress={() => { router.push('/(logged)/(mais)/(carrinho)'); }}
                activeOpacity={0.8}
                style={{ alignItems: 'center' }}
            >
                <View style={botaoFluanteStilo}>
                    <AntDesign name="shopping-cart" size={28} color="white" />
                </View>
                <Text className="text-[10px] font-bold mt-1 text-slate-500 dark:text-slate-400">
                    Carrinho
                </Text>
            </TouchableOpacity>
        </View>
    );
}