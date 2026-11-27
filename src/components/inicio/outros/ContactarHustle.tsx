import { Text } from '@/components/ui/text';
import { supabase } from '@/utils/supabase';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import SocialButtons from './SocialButtons';

export default function ContactarHustle() {

    const [Hustle, setHustle]=useState<any>('')

      const fetchHustleData = async () => {   

    const { data: hustle, error } = await supabase
    .from('hustle')
    .select('whatsapp')

    if (error) {
        console.log(error)
        return
    } else {
        console.log(hustle[0].whatsapp)
        setHustle(hustle[0])
    }

    }

    useEffect(() => {

    fetchHustleData()

    }, []);

  return (
    <View style={{width:'100%', justifyContent:'center', padding:10}} > 
        {Hustle.whatsapp &&
            <>
            <Text style={{fontSize:13}} >Deseja registrar a sua empresa?</Text>
            <SocialButtons tipo='whatsapp' nom='Contactar e registrar empresa' valor={`${Hustle.whatsapp}`} />
            </>
        }   
    </View>
  )
}