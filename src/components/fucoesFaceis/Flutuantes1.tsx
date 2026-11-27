import {
  Dialog,
  DialogContent,
  DialogTrigger
} from "@/components/ui/dialog";
import AntDesign from '@expo/vector-icons/AntDesign';
import { ScrollView, TouchableOpacity, View, } from 'react-native';
// import MandarLocalizacao from '../outros/MandarLocalizacao';
// import TenhoPrecisoImovel from '../outros/TenhoPrecisoImovel';
import { botaoFluanteStilo } from "@/constants/styles";
import { useState } from "react";
import ContactarHustle from "../inicio/outros/ContactarHustle";
import { Text } from '../ui/text';
import FlutuantesCarrinho from "./FlutanteCarrinho";
import MeuLink from "./MeuLink2";

export default function Flutuantes1() {

  const [open, setOpen] = useState(false)

  const links1=[
    {nome:'Sugestão',
      link:'/(logged)/(mais)/(zdefinicoes)/sugestao',
      icone:'alert-circle-sharp',
      key:1
    },
    {nome:'Perfil',
    link:'/(logged)/(mais)/perfil',
    icone:'person',
    key:2
    },
    {nome:'Locais',
    link:'/(logged)/(mais)/localizacao',
    icone:'pin',
    key:3
    },
  ]

  return (
    <View
      style={{ 
            gap:10,
            position: 'absolute', 
            bottom: 135, 
            right: 10, 
            zIndex: 50, 
            alignItems: 'center' 
          }}
     >

    <FlutuantesCarrinho/>

    <Dialog open={open} onOpenChange={setOpen} >
      {/* Botão Flutuante (Trigger) */}
      <DialogTrigger asChild>
        <TouchableOpacity 
          activeOpacity={0.8}
          style={{ 
            alignItems: 'center' 
          }}
        >
          <View 
            style={botaoFluanteStilo}
          >
            <AntDesign name="plus" size={28} color="white" />
          </View>
          <Text className="text-[10px] font-bold mt-1 text-slate-500 dark:text-slate-400">
            Funções
          </Text>
        </TouchableOpacity>
      </DialogTrigger>

      {/* Conteúdo do Dialog */}
      <DialogContent className="min-w-[90%] min-h-[100px] max-h-[400px] rounded-[24px] p-[20px] rounded-xl shadow-lg p-4">
        <ScrollView>
        <Text className="text-center font-black text-slate-400 uppercase text-[10px] mb-4 tracking-widest">
          O que deseja fazer?
        </Text>
        
        <View className="flex-row justify-around items-center">
          {links1.map((item)=>(
            <MeuLink onPress={()=>setOpen(false)} key={item.key} nome={item.nome} link={item.link} icone={item.icone} params={undefined} familia={undefined}/>  
          ))}
        </View>
        <ContactarHustle/>
        </ScrollView>
      </DialogContent>
    </Dialog>
    </View>
  );
}