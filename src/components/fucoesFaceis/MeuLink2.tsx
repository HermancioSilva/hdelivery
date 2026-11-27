import { Text } from '@/components/ui/text';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

interface IconeProps{
  icone:string;
  familia:string
}

interface CaminhoProp {
  nome: string
  link: string,
  key: number,
  params?: {} | undefined,
  icone:string |undefined;
  familia:string |undefined;
  onPress?: () => void |undefined;
}

export default function MeuLink({nome, link, params,icone,onPress}:CaminhoProp) {
  return (
            <Pressable
              onPress={()=>{
                onPress?.()
                router.push(link as any)
              }} 
              style={({ pressed }) => [
                {
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                  opacity: pressed ? 0.9 : 1
                }
              ]}
              className=" items-center justify-between"
            >
              <View style={{flexDirection:'column', justifyContent:'center', alignItems:'center', gap:5}} >
              {icone &&
              <Ionicons
                name={icone as any}
                size={20}
                color="white"
              />
            }
              
              {/* Texto do Link */}
              <Text style={{ color: 'white',fontSize:10 }} className="text-sm font-medium text-card-foreground">
                {nome}
              </Text>
              </View>
              
              
            </Pressable>
  )
}
