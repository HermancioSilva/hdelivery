import { PedidoProps } from '@/constants/interfaces';
import { View } from 'react-native';
import { CardEstabelecimento } from '../detalhesEacoes/CardEstabelecimento';
import InfoUsuario from '../inicio/perfil/InfoUsuario';

export default function Quem({ quem, pedido }: { quem:'hd_empresa'| 'entregador'; pedido: PedidoProps}) {
    
  
    return (
    <View>
        <InfoUsuario userId={`${pedido.user_id}`} />
    </View>
  )
}