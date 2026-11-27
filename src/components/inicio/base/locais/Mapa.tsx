import { CustomButton } from '@/components/ui/custom-button';
import { Color } from '@/constants/styles';
import { useAuth } from '@/providers/AuthProvider';
import Fontisto from '@expo/vector-icons/Fontisto';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Modal, Text, TouchableOpacity, View, useColorScheme } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
const Icone = require('@/assets/images/bluepin.png');

interface EstabelecimentoMapaProps {
  id: string;
  nome: string;
  latitude: number;
  longitude: number;
  estabelecimento_logo_url: string | null;
  empresa_logo_url: string | null;
}

interface LocaisProps {
  id: string;
  title: string;
  coordinates: { latitude: number; longitude: number };
  icon?: string;
}

type MapTypes = 'standard' | 'satellite' | 'hybrid' | 'terrain';

interface MapTypeOption {
  id: MapTypes;
  label: string;
}

export default function Mapa({ MapaProps }: { MapaProps: EstabelecimentoMapaProps[] | null }) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { latitude, longitude } = useAuth();

  const colors = {
    background: isDark ? '#121212' : '#f3f4f6',
    text: isDark ? '#f9fafb' : '#1f2937',
  };

  const [modalVisible, setModalVisible] = useState(false);
  const [locais, setLocais] = useState<LocaisProps[]>([]);
  // Definido 'hybrid' como o estado inicial padrão
  const [mapType, setMapType] = useState<MapTypes>('hybrid');
  const isNavigatingRef = useRef(false);

  const mapTypeOptions: MapTypeOption[] = [
    { id: 'standard', label: 'Padrão' },
    { id: 'satellite', label: 'Satélite' },
    { id: 'hybrid', label: 'Híbrido' },
    { id: 'terrain', label: 'Terreno' },
  ];

  useEffect(() => {
    if (MapaProps != null) {
      const locaisCarregados = MapaProps
        .filter(el => el.latitude && el.longitude)
        .map(element => ({
          id: element.id.toString(),
          title: element.nome,
          coordinates: {
            latitude: element.latitude,
            longitude: element.longitude,
          },
          icon: element.estabelecimento_logo_url || element.empresa_logo_url || undefined,
        }));

      setLocais(locaisCarregados);
    }
  }, [MapaProps]);

  const LUANDA_COORDS = {
    latitude: latitude || -8.839988,
    longitude: longitude || 13.289437,
  };

  const handleMarkerPress = (id: string, title: string) => {
    if (isNavigatingRef.current) return;
    
    isNavigatingRef.current = true;

    router.push({
      pathname: '/(logged)/(inicio)/EmpresaDetalhe',
      params: { id, nome: title }
    });

    setTimeout(() => {
      isNavigatingRef.current = false;
    }, 3000);
  };

  return (
    <View>
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
        style={{ borderRadius: 20, backgroundColor: Color }}
        className="w-full p-4 flex-row justify-center items-center shadow-md"
      >
        <Fontisto name="map" size={20} color="white" style={{ marginRight: 8 }} />
        <Text className="text-white font-bold text-base">Visualizar no Mapa ({locais.length})</Text>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={false}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView className='bg-primary' style={{ flex: 1}}>
          <View style={{ flex: 1, padding: 15 }}>
            
            <View className="flex-row justify-between items-center mb-4 px-2">
              <Text className="font-black text-xl" style={{ color: colors.text }}>Mapa de Estabelecimentos</Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                className="p-2 bg-gray-200 dark:bg-gray-800 rounded-full"
              >
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <View style={{ flex: 1, borderRadius: 30, overflow: 'hidden', marginBottom: 15, position: 'relative' }}>
              <MapView
                provider={PROVIDER_DEFAULT}
                showsUserLocation
                region={{
                  latitude: LUANDA_COORDS.latitude,
                  longitude: LUANDA_COORDS.longitude,
                  latitudeDelta: 0.007,
                  longitudeDelta: 0.007,
                }}
                style={{ width: '100%', height: '95%' }}
                mapType={mapType}
              >
                {locais.map(local => (
                  <Marker
                    key={local.id}
                    coordinate={local.coordinates}
                    title={local.title}
                    onPress={() => handleMarkerPress(local.id, local.title)}         
                  >
                    <Image
                      source={local.icon ? { uri: local.icon } : Icone}
                      style={{ width: 30, height: 30, borderRadius: 50, borderWidth: 2, borderColor: Color }}
                      contentFit="cover"
                    />
                  </Marker>
                ))}
              </MapView>

              {/* Seletor dinâmico posicionado à ESQUERDA */}
              <View style={{ 
                position: 'absolute', 
                top: 15, 
                left: 15, 
                backgroundColor: isDark ? 'rgba(18,18,18,0.9)' : 'rgba(255,255,255,0.9)', 
                borderRadius: 12, 
                padding: 6, 
                gap: 6, 
                elevation: 5, 
                shadowColor: '#000', 
                shadowOffset: { width: 0, height: 2 }, 
                shadowOpacity: 0.2, 
                shadowRadius: 4 
              }}>
                {mapTypeOptions.map((item) => {
                  const isSelected = mapType === item.id;
                  return (
                    <TouchableOpacity 
                      key={item.id}
                      onPress={() => setMapType(item.id)}
                      style={{ 
                        paddingVertical: 6, 
                        paddingHorizontal: 12, 
                        borderRadius: 8, 
                        backgroundColor: isSelected ? Color : 'transparent' 
                      }}
                    >
                      <Text style={{ 
                        color: isSelected ? '#fff' : colors.text, 
                        fontWeight: 'bold', 
                        fontSize: 12 
                      }}>
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <CustomButton title='Fechar Mapa' onPress={() => setModalVisible(false)}/>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}