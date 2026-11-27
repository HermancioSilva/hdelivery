import { Stack } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import TopoGeral from '@/components/inicio/outros/TopoGeral';

const _layout = () => {
  return( 
    <Stack
      screenOptions={{
              header: ({ options, back }) =><TopoGeral options={options} back={back}/>,
            }}
    />
  )
}

export default _layout

    