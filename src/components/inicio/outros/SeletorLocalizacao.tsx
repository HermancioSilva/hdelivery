import { Color } from '@/constants/styles';
import { useGlobalAlert } from '@/providers/AlertProvider';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/utils/supabase';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';

export interface ItemLocalizacao {
  id: string;
  latitude: number | null;
  longitude: number | null;
  texto: string;
  endereco?: string | null;
  isGPS?: boolean;
}

interface SeletorLocalizacaoProps {
  onLocalizacaoSelecionada: (local: ItemLocalizacao | null) => void;
  titulo?: string;
  buscarEndereco?: boolean; // Se true, processa a geocodificação reversa
}

export default function SeletorLocalizacao({
  onLocalizacaoSelecionada,
  titulo = 'Entregar em:',
  buscarEndereco = false,
}: SeletorLocalizacaoProps) {

  const { showAlert } = useGlobalAlert();
  const [locais, setLocais] = useState<ItemLocalizacao[]>([]);
  const [localizacaoSelecionada, setLocalizacaoSelecionada] = useState<ItemLocalizacao | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const { user } = useAuth();

  const buscaLocalizacoes = async () => {
    try {
      const { data, error } = await supabase
        .from('localguardado')
        .select('id, latitude, longitude, texto, endereco')
        .eq('user_id', user?.id);

      if (error) throw error;

      const botaoGPS: ItemLocalizacao = {
        id: 'gps-atual',
        latitude: null,
        longitude: null,
        texto: '📍 Localização Atual (GPS)',
        isGPS: true,
      };

      if (data) {
        setLocais([botaoGPS, ...(data as ItemLocalizacao[])]);
      } else {
        setLocais([botaoGPS]);
      }
    } catch (error) {
      console.error('Erro ao buscar localização:', error);
    }
  };

  useEffect(() => {
    buscaLocalizacoes();
  }, []);

  const handleSelecionarLocal = async (item: ItemLocalizacao) => {
    try {
      setLoadingId(item.id);
      let latitude = item.latitude;
      let longitude = item.longitude;

      if (item.isGPS) {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          showAlert({ title: 'Permissão negada', message: 'Precisas de permitir o acesso à localização para usar o GPS.' });
          setLoadingId(null);
          return;
        }

        const gpsCoords = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        latitude = gpsCoords.coords.latitude;
        longitude = gpsCoords.coords.longitude;
      }

      let enderecoFormatado = item.endereco || null;

      // O processamento do endereço via expo-location SÓ EXECUTA se buscarEndereco for TRUE
      if (buscarEndereco && latitude && longitude) {
        try {
          const dadosExpo = await Location.reverseGeocodeAsync({ latitude, longitude });
          if (dadosExpo.length > 0) {
            const info = dadosExpo[0];
            const regiao = info.region || null;
            const subregiao = info.subregion || info.city || null;
            const distrito = info.district || null;

            const partes = [distrito, subregiao, regiao].filter(Boolean);
            if (partes.length > 0) {
              enderecoFormatado = partes.join(', ');
            }
          }
        } catch (geoErr) {
          console.error("Erro na geocodificação reversa:", geoErr);
        }
      }

      const localFinal: ItemLocalizacao = {
        id: item.id,
        latitude,
        longitude,
        texto: item.texto,
        endereco: enderecoFormatado,
      };

      setLocalizacaoSelecionada(localFinal);
      onLocalizacaoSelecionada(localFinal);

      if (item.isGPS) {
        showAlert({ title: 'GPS Pronto', message: 'Localização obtida com sucesso!' });
      }

    } catch (err) {
      showAlert({ title: 'Erro', message: 'Não foi possível processar a localização.' });
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <View>
      <Text className="text-xs text-muted-foreground mb-2">{titulo}</Text>
      <FlatList
        horizontal
        data={locais}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => {
          const isSelected = localizacaoSelecionada?.id === item.id;
          const isLoading = loadingId === item.id;
          
          const displayText = isSelected && localizacaoSelecionada?.endereco 
            ? `${item.texto} (${localizacaoSelecionada.endereco})` 
            : item.texto;

          return (
            <TouchableOpacity
              onPress={() => handleSelecionarLocal(item)}
              disabled={loadingId !== null}
              className={`px-4 py-2.5 rounded-full border flex-row items-center gap-2 ${
                isSelected ? 'bg-primary border-primary' : 'bg-muted/40 border-border/60'
              }`}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color={Color} />
              ) : (
                <Text className={`text-xs font-medium ${isSelected ? 'text-primary-foreground' : 'text-foreground'}`}>
                  {displayText}
                </Text>
              )}
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}