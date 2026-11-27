import { PedidoProps } from '@/constants/interfaces';
import { router } from 'expo-router';
import { Image, TouchableOpacity, View } from 'react-native';
import { Text } from '../ui/text';

interface Props {
  item: PedidoProps;
  link?: string;
  quem:'hd_empresa' | 'entregador';
}

export default function ListaItemItem({ item, link, quem }: Props) {
  
  const handlePress = () => {
    console.log(item.id)
    if (link) {
      router.push({pathname:link as any,params:{id:item.id, hd_empresa:item.hd_empresa, nome:item.user_id.nome}}); 
    }
  };

  // Tratamento visual para o Status de Aceite (true, false, null)
  const getAceiteBadge = () => {
    if (item.aceite === true) {
      return { label: 'Aceito', bg: 'bg-green-100 dark:bg-green-950/40', text: 'text-green-700 dark:text-green-400' };
    }
    if (item.aceite === false) {
      return { label: 'Negado', bg: 'bg-destructive/10', text: 'text-destructive' };
    }
    return { label: 'Em espera', bg: 'bg-yellow-100 dark:bg-yellow-950/40', text: 'text-yellow-700 dark:text-yellow-400' };
  };

  const statusAceite = getAceiteBadge();

  return (
    <TouchableOpacity 
      activeOpacity={link ? 0.7 : 1}
      onPress={handlePress}
      className="p-3 mb-2 border border-border rounded-xl flex-row items-center gap-3 shadow-sm active:scale-[0.99] transition-transform"
    >
      {/* Imagem do Item */}
      <Image 
        style={{width:60, height:60}}
        source={{ uri:item.user_id.avatar_url || 'https://via.placeholder.com/60' } }
        className="w-16 h-16 rounded-lg bg-muted"
        resizeMode="cover"
      />

      {/* Conteúdo Principal */}
      <View className="flex-1 justify-between py-0.5">
        <View className="flex-row justify-between items-start gap-1">
          <Text className="font-semibold text-base flex-1" numberOfLines={1}>
            {`${item.user_id.nome }` || 'Item sem nome'}
          </Text>
          {/* Preço formatado (assumindo centavos do banco) */}
          <Text className="font-bold text-sm text-primary">
            {item.codigo_pedido || 'N/A'}
          </Text>
        </View>

        {/* Detalhes / Observações */}

        {/* Rodapé do Card: Data + Badges de Status */}
        <View className="flex-row justify-between items-center mt-1">
          <Text className="text-muted-foreground text-[11px]">
            {new Date(item.created_at).toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: '2-digit',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </Text>

          {/* Grupo de Status */}
          <View className="flex-row gap-1.5">
            {/* Status do Aceite */}
            <View className={`px-2 py-0.5 rounded-md ${statusAceite.bg}`}>
              <Text className={`text-[10px] font-bold uppercase tracking-wider ${statusAceite.text}`}>
                {statusAceite.label}
              </Text>
            </View>

            {/* Status da Resolução */}
            <View className={`px-2 py-0.5 rounded-md ${item.resolvido ? 'bg-muted' : 'bg-blue-100 dark:bg-blue-950/40'}`}>
              <Text className={`text-[10px] font-bold uppercase tracking-wider ${item.resolvido ? 'text-muted-foreground' : 'text-blue-600 dark:text-blue-400'}`}>
                {item.resolvido ? 'Resolvido' : 'Pendente'}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}