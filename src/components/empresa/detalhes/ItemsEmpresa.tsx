import Items from '@/components/inicio/base/produtosServicos/Items';
import { Text } from '@/components/ui/text';
import { Items as Item } from '@/constants/interfaces';
import { useEffect, useState } from 'react';
import { View } from 'react-native';


export default function ItemsEmpresa({id}:{id:string}) {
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
  return (
        <View>
            <Text>Produtos</Text>
            <Items horizontal={true} Produtos={Produtos}/>
            <Text>Serviços</Text>
            <Items horizontal={true} Produtos={Produtos}/>
        </View>
  )
}