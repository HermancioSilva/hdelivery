import { Items as Item } from '@/constants/interfaces';
import { Text } from '@rn-primitives/label';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, TouchableOpacity, View } from 'react-native';
import Items from './items2';

// Importações dos componentes do React Native Reusables
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { Color } from '@/constants/styles';
import Feather from '@expo/vector-icons/Feather';

export default function Inicio2() {
  const [Produtos, setProdutos] = useState<Item[]>([]);
  const [pesquisa, setPesquisa] = useState(''); // Estado para controlar o texto digitado

  const produtos = async () => {
    await fetch('https://dummyjson.com/products')
        .then(res => res.json())
        .then(data =>
          setProdutos(data.products)
        );

        
  }

  useEffect(() => {
    produtos();
  }, []);

  // Filtra os produtos em tempo real mantendo a consistência dos dados nas duas listas


  return (
    <View>
      
      {/* Formulário de Pesquisa - React Native Reusables */}
      <View className='flex-row items-center gap-2 mb-3 w-full'>
        <View className='flex-1'>
          <Input
            style={{color:'white'}}
            placeholder='Pesquisar receitas...'
            value={pesquisa}
            onChangeText={setPesquisa}
            clearButtonMode='while-editing'
          />
        </View>
        <Button size='icon' variant='default'>
          <Feather name="search" size={18} color="white"  className='text-primary-foreground' />
        </Button>
      </View>
      {/* <View>
        <TabsDestaques Produtos={Produtos} />
      </View> */}

      <View className='gap-2' style={{flexDirection:'row'}}>
        
        {/* Coluna Esquerda: Lista de Nomes */}
        <View style={{ width: '25%', maxHeight:'90%' }}>
          {Produtos && (
            <FlatList
              data={Produtos}
              renderItem={({ item }) => (
                <TouchableOpacity className='py-4 px-2 bg-primary '>
                  <Text numberOfLines={1} className='text-xs text-white'>{item.title}</Text>
                </TouchableOpacity>
              )}
              keyExtractor={ite => ite.id.toString()}
            />
           )}
        </View>

        {/* Coluna Direita: Vitrine de Cards */}
        <View style={{ width: '70%'}}>
          {!Produtos ?
          (
          <View style={{justifyContent:'center', alignItems:'center'}}>
            <ActivityIndicator size={'large'} color={Color} />
          </View>
          )
          :
          ( 
          <Items Produtos={Produtos} />  
          )}
        </View>
      </View>
      
    </View>
  );
}