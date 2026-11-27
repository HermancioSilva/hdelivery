import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Items as Item } from '@/constants/interfaces';
import React from 'react';
import { Text, View } from 'react-native';
import Destaques from './Destaques';

export default function TabsDestaques({ Produtos }: { Produtos: Item[] }) {
    
const [value, setValue] = React.useState('account');

  return (
    <View>
      <View >
        <Tabs value={value} onValueChange={setValue}>
            <TabsList >
              <TabsTrigger value="account"><Text>Destaques</Text></TabsTrigger>
              <TabsTrigger value="password"><Text>Favoritos</Text></TabsTrigger>
            </TabsList>
         
          <TabsContent  value="account"><Destaques Produtos={Produtos}/></TabsContent>
          <TabsContent value="password"><Destaques Produtos={Produtos} /></TabsContent>
        </Tabs>  
      </View>
    </View>
  )
}