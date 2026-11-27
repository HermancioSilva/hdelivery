import { Stack } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import TopoGeral from '@/components/inicio/outros/TopoGeral';

const _layout = () => {
  return( 
    <Stack
      screenOptions={{
        headerShown: false,        
      }}
    />
  )
}

export default _layout