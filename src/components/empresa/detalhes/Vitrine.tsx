import Imagem from '@/components/inicio/outros/Imagem'
import { Text } from '@/components/ui/text'
import { EmpresaDados } from '@/constants/interfaces'
import { Color } from '@/constants/styles'
import { View } from 'react-native'

export default function Vitrine({empresa}:{empresa:EmpresaDados}) {
    const imagens={
        logo:empresa.logo_url?empresa.logo_url :null,
        capa:empresa.capa_url?empresa.capa_url :null,
    }
  return (
    <View>
        <View>
            <Imagem url={imagens.capa} w={365} y={200} c={Color} r={10}/>
        </View>
        <View style={{marginTop:-65, marginLeft:20, flexDirection:'row',alignItems:'flex-end'}} >
            <Imagem url={imagens.logo} w={120} y={120} c={Color} r={100}/>
            <View style={{alignItems:'center'}}>
                <Text style={{color:Color, fontSize:23}} numberOfLines={2} >{empresa.nome}</Text>
            </View>
        </View>
        
    </View>
  )
}