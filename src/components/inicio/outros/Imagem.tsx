import {
  Dialog,
  DialogContent,
  DialogTrigger
} from "@/components/ui/dialog"
import { Image } from 'expo-image'
import { Pressable, View } from 'react-native'

export default function Imagem({r,w,y,c,url}:{r:number,w:number,y:number, c:string, url:string |null}) {
  return (
    <View>     
      <Dialog>
        {/* O asChild faz o Trigger repassar o evento de abrir para o Pressable */}
        <DialogTrigger asChild>
          <Pressable 
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1
            })}
          >
             {/* Substitua o source pela sua imagem real */}
             <Image 
              cachePolicy="memory-disk"
              contentFit="contain"
               source={url? url:"https://picsum.photos/200"} 
               style={{ width: w, height: y, borderRadius: r, borderWidth:2,borderColor:c }} 
             />
          </Pressable>
        </DialogTrigger>
        
        <DialogContent style={{padding:0}}>
          <View >
            <Image 
              cachePolicy="memory-disk"
              contentFit="contain"
               source={url? url:"https://picsum.photos/200"}
               style={{ width: 350, height: 380, borderRadius: 8 }} 
             /> 
          </View>
        </DialogContent>
      </Dialog>
    </View>
  )
}