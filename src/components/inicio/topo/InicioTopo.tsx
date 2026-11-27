import { pedidoService } from '@/utils/pedidoService'
import FontAwesome from '@expo/vector-icons/FontAwesome'
import { Image, ImageBackground } from 'expo-image'
import { Link, router } from 'expo-router'
import { TouchableOpacity, View } from 'react-native'

import { useAuth } from '@/providers/AuthProvider'


import { Text } from '@/components/ui/text'
import EmpresaTopo from './WidgetEmpresaTopo'
import WidgetTrabalhoTopo from './WidgetTrabalhoTopo'
import NotificacaoLocalizacao from './notificacao'




const fundoImg = require('@/assets/images/fundo4.png')
const iconImg = require('@/assets/images/icon.png')

const InicioTopo = () => {
  const { user } = useAuth()

  const stilos = {
    width: 40,
    height: 40,
    borderWidth: 2,
    borderColor: '#ccc',
    borderRadius: 50,
  }


  const marce=async()=>{
    await pedidoService.notificacaoEstabelecimento('6')

    // if (error) {
    //   console.log(error)
    // } else {
    //   await sendPushNotification({expoPushToken:data?.expo_push_token, is_funcionario:false, mensagem:'Texte',titulo:'Notificação', tipo:'pedido', receptor:'Eu'})
    // }

  }


  return (
    <View className="gap-2">

      <ImageBackground source={fundoImg}>
        <View className="px-2 flex-row justify-between">
          <View style={{ gap: 15 }} className="px-2 my-2 flex-row justify-between items-center">
            <Link href="/(logged)/(mais)">
              <FontAwesome name="navicon" size={30} color="white" />
            </Link>
            <EmpresaTopo/>
            <WidgetTrabalhoTopo/>
            <NotificacaoLocalizacao/>
          </View>

          <TouchableOpacity onPress={()=>router.replace('/(logged)/(inicio)/(tabs)')} className="px-2 flex-row items-center gap-2">
            <Text className="font-bold text-white">Hustle</Text>
            <Image style={stilos} source={iconImg} />
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </View>
  )
}

export default InicioTopo