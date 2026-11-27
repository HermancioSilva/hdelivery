import { Image } from 'expo-image';
import { View } from 'react-native';

export default function SplashView() {
  return (
    <View style={{ flex: 1 }}>
      <Image
        source={require('../../assets/images/fundo1.png')}
        style={{ flex: 1 }}
        contentFit="cover"
      />
    </View>
  );
}