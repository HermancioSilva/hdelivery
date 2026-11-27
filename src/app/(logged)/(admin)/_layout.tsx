import { Stack } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import TopoGeral from '@/components/inicio/outros/TopoGeral';

const _layout = () => {
  return( 
    <Stack
      screenOptions={{
              header: ({ options, back }) =><TopoGeral options={options} back={back}/>,
            }}
    >
      <Stack.Screen
        name='index'
        options={{
          title: 'H Delivery',
        }}
      />

      <Stack.Screen
        name='(frota)'
        options={{
          title: 'Frota',
        }}
      />

      <Stack.Screen
        name='(funcionarios)'
        options={{
          title: 'Funcionários',
        }}
      />
      <Stack.Screen
        name='(empresa)'
        options={{
          title: 'Empresa',
        }}
      />
      <Stack.Screen
        name='(parceiros)'
        options={{
          title: 'Parceiros',
        }}
      />
      <Stack.Screen
        name='(definicoes)'
        options={{
          title: 'Definições',
        }}
      />
      <Stack.Screen
        name='(entregas)'
        options={{
          headerShown:false
        }}
      />

    </Stack>
  )
}

export default _layout