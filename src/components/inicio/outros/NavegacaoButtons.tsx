import Ionicons from '@expo/vector-icons/Ionicons';
import {
  Alert,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const styles = StyleSheet.create({
  scrollContainer: {
    paddingVertical: 10,
  },
  button: {
    marginHorizontal: 6,
    width: 170,
    height: 65,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: 12,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3.84,
    elevation: 4,
  },
  buttonText: {
    fontWeight: 'bold',
    marginLeft: 8,
    fontSize: 14,
  },
});

type OpcaoNavegacao = 'nativo' | 'waze' | 'geral';

interface NavegacaoButtonsProps {
  latitude: number | string | undefined;
  longitude: number | string | undefined;
  nomeDestino?: string;
}

export default function NavegacaoButtons({
  latitude,
  longitude,
  nomeDestino = 'Destino',
}: NavegacaoButtonsProps) {
  if (!latitude || !longitude || latitude === '' || longitude === '') {
    return (
      <View className="p-2 items-center justify-center">
        <Text className="text-xs text-muted-foreground">
          Aguardando localização...
        </Text>
      </View>
    );
  }

  const handleNavegacao = async (tipo: OpcaoNavegacao) => {
    const latLng = `${latitude},${longitude}`;
    const labelDestino = encodeURIComponent(nomeDestino);

    try {
      switch (tipo) {
        // Google Maps (Android) / Apple Maps (iOS)
        case 'nativo':
          if (Platform.OS === 'ios') {
            const appleMaps = `maps://?q=${labelDestino}&ll=${latLng}`;
            await Linking.openURL(appleMaps);
          } else {
            // Tenta abrir o aplicativo Google Maps
            const googleMapsApp = `comgooglemaps://?q=${latLng}`;

            if (await Linking.canOpenURL(googleMapsApp)) {
              await Linking.openURL(googleMapsApp);
            } else {
              // Caso não exista, abre no navegador
              await Linking.openURL(
                `https://www.google.com/maps/search/?api=1&query=${latLng}`
              );
            }
          }
          break;

        // Waze
        case 'waze':
          const wazeApp = `waze://?ll=${latLng}&navigate=yes`;

          if (await Linking.canOpenURL(wazeApp)) {
            await Linking.openURL(wazeApp);
          } else {
            // Fallback para o Waze Web
            await Linking.openURL(
              `https://waze.com/ul?ll=${latLng}&navigate=yes`
            );
          }
          break;

        // Mantém o comportamento atual do sistema
        case 'geral':
          const url =
            Platform.OS === 'ios'
              ? `maps:0,0?q=${labelDestino}@${latLng}`
              : `geo:0,0?q=${latLng}(${labelDestino})`;

          await Linking.openURL(url);
          break;
      }
    } catch (error) {
      Alert.alert(
        'Erro',
        'Não foi possível abrir o aplicativo de navegação.'
      );
    }
  };

  const getConfig = (tipo: OpcaoNavegacao) => {
    switch (tipo) {
      case 'nativo':
        return {
          icon: Platform.OS === 'ios' ? 'map-outline' : 'logo-google',
          color: '#3B82F6',
          label: Platform.OS === 'ios' ? 'Apple Maps' : 'Google Maps',
        };

      case 'waze':
        return {
          icon: 'navigate-circle-outline',
          color: '#33CCFF',
          label: 'Waze',
        };

      case 'geral':
        return {
          icon: 'location-outline',
          color: '#10B981',
          label: 'Mapas do Sistema',
        };
    }
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContainer}
    >
      {(['nativo', 'waze', 'geral'] as OpcaoNavegacao[]).map((tipo) => {
        const config = getConfig(tipo);

        return (
          <TouchableOpacity
            key={tipo}
            onPress={() => handleNavegacao(tipo)}
            style={[
              styles.button,
              {
                backgroundColor: config.color,
              },
            ]}
          >
            <Ionicons
              name={config.icon as any}
              size={24}
              color="white"
            />

            <Text
              numberOfLines={1}
              style={[
                styles.buttonText,
                {
                  color: 'white',
                },
              ]}
            >
              {config.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}