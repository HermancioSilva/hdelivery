import Constants from 'expo-constants'
import * as Location from 'expo-location'
import * as Notifications from 'expo-notifications'
import { useEffect, useState } from 'react'
import { Platform, View } from 'react-native'

import { useAuth } from '@/providers/AuthProvider'
import { supabase } from '@/utils/supabase'

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface NotificationData {
  expoPushToken: string;
  receptor: string;
  titulo: string;
  tipo: 'pedido'|'respostaPedido';
  mensagem: string |null;
  is_funcionario: boolean;
}

export async function sendPushNotification({ expoPushToken, receptor, titulo, tipo, mensagem, is_funcionario }: NotificationData) {
  const message = {
    to: expoPushToken,
    sound: 'not',
    title: titulo,
    body: mensagem,
    data: { receptor: receptor, tipo: tipo, is_funcionario:is_funcionario },
  };

  await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Accept-encoding': 'gzip, deflate',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
  });
}

function handleRegistrationError(errorMessage: string) {
  alert(errorMessage);
  throw new Error(errorMessage);
}

async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    handleRegistrationError('Permission not granted to get push token for push notification!');
    return;
  }
  const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
  if (!projectId) {
    handleRegistrationError('Project ID not found');
  }
  try {
    const pushTokenString = (
      await Notifications.getExpoPushTokenAsync({
        projectId,
      })
    ).data;
    console.log(pushTokenString);
    return pushTokenString;
  } catch (e: unknown) {
    handleRegistrationError(`${e}`);
  }
}

const NotificacaoLocalizacao = () => {
  const { user, setLatitude, setLongitude } = useAuth()
  const [expoPushToken, setExpoPushToken] = useState('');
  const [notification, setNotification] = useState<Notifications.Notification | undefined>(
    undefined
  );

  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(true);

  // Efeito para obter a localização
  useEffect(() => {
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          console.warn('Permissão de localização negada.');
          setLocation({ latitude: -8.839, longitude: 13.289 });
          setLoadingLocation(false);
          return;
        }

        let currentLoc = await Location.getCurrentPositionAsync({});
        setLocation({
          latitude: currentLoc.coords.latitude,
          longitude: currentLoc.coords.longitude
        });
        setLatitude(currentLoc.coords.latitude);
        setLongitude(currentLoc.coords.longitude);
        
      } catch (err) {
        console.error('Erro ao obter localização do GPS:', err);
        setLocation({ latitude: -8.839, longitude: 13.289 });
      } finally {
        setLoadingLocation(false);
      }
    })();
  }, []);

  // Efeito para registo de notificações e atualização do token
  useEffect(() => {
    if (!user?.id) return;

    registerForPushNotificationsAsync()
      .then(token => {
        if (!token) return;
        
        setExpoPushToken(token);
        
        supabase.from('profiles')
          .update({expo_push_token: token })
          .eq('user_id', user.id)
          .then(response => {
            if (response.error) {
              console.error('Erro ao atualizar o token de push no Supabase:', response.error);
            } else {
              console.log('Token de push atualizado com sucesso no Supabase');
            }
          });
      })
      .catch((error: any) => setExpoPushToken(`${error}`));

    const notificationListener = Notifications.addNotificationReceivedListener(notification => {
      setNotification(notification);
    });

    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      console.log(response);
    });

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, [user?.id]);

  return (
    <View className="gap-2">
    </View>
  )
}

export default NotificacaoLocalizacao;