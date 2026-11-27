import { View, Text } from 'react-native'
import React,{useEffect} from 'react'
import { Stack, useLocalSearchParams } from 'expo-router'
import Pedido from '@/components/pedido/Pedido'

const detalheEntrega = () => {
    const {id,nome, hd_empresa}=useLocalSearchParams()
    useEffect(()=>{
        console.log(nome)
    })
  return (
    <View style={{flex:1}}>
      <Stack.Screen options={{title:nome?.toString()}} />
        <Pedido id={`${id}`} nome={`${nome}`} quem='entregador' />
    </View>
  )
}

export default detalheEntrega