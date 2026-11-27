import { Text } from '@/components/ui/text';
import { Ionicons } from '@expo/vector-icons';
import Feather from '@expo/vector-icons/Feather';
import { Link } from 'expo-router';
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
  familia:string |undefined
}

export default function MeuLink({nome, link, params,icone,familia}:CaminhoProp) {
  return (
    <Link 
            href={{pathname:link as any, params}} 
            asChild // Garante que o Link passe as propriedades de navegação para o Pressable de forma limpa
          >
            
            {/* Trocamos o View com classes de transição por um Pressable nativo estilizado */}
            <Pressable 
              style={({ pressed }) => [
                {
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                  opacity: pressed ? 0.9 : 1
                }
              ]}
              className="w-full flex-row items-center justify-between p-4 bg-primary border border-border rounded-xl"
            >
              <View style={{flexDirection:'row', justifyContent:'center', alignItems:'center', gap:10}} >
              {icone &&
              <Ionicons
                name={icone as any}
                size={24}
                color="white"
              />
            }
              
              {/* Texto do Link */}
              <Text style={{ color: 'white' }} className="text-sm font-medium text-card-foreground">
                {nome}
              </Text>
              </View>
              
              {/* Ícone Indicador na Direita */}
              <Feather 
                name="chevron-right" 
                size={16} 
                className="text-muted-foreground" 
              />
              
            </Pressable>
          </Link>
  )
}
