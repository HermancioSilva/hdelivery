import React, { useState } from 'react';
import { View, TouchableOpacity, Switch, useColorScheme } from 'react-native';
import { Text } from '@/components/ui/text';
import {useAuth} from '@/providers/AuthProvider';
import { useGlobalAlert } from '@/providers/AlertProvider';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  Alert,
} from 'react-native';



export default function TerminarSessão() {

const {logout}=useAuth()
  const { showAlert } = useGlobalAlert();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const colors = {
    background: isDark ? '#121212' : '#f3f4f6',
    text: isDark ? '#f9fafb' : '#1f2937',
    card: isDark ? '#1f2937' : '#ffffff',
    border: isDark ? '#374151' : '#e5e7eb',
  };

   const handleLogout = () => {

    showAlert({ title: 'Terminar sessão',
                message: 'Tem certeza que deseja encerrar a sessão?',
                textConfirm:'Sair',
                onConfirm: async () => {
                    try {
                      logout()
                    } catch (error) {
                      Alert.alert("Erro", "Falha ao sair. Tente novamente.");
                    }
                  } 
              });
  };


  return (
   <View className="rounded-[30px] border overflow-hidden mb-8" style={{ backgroundColor: colors.card, borderColor: colors.border }}>
             <TouchableOpacity 
               activeOpacity={0.7}
               onPress={handleLogout}
               className="p-5 flex-row items-center"
               style={{ width: '100%'}}
             >
               <View className="w-11 h-11 rounded-full items-center justify-center bg-red-50 dark:bg-red-950/30">
                 <Ionicons name="log-out-outline" size={20} color="#ef4444" />
               </View>
               <View className="flex-1 ml-4">
                 <Text className="font-black text-red-500 text-base">Terminar Sessão</Text>
                 <Text className="text-[10px] text-red-500/50 uppercase font-bold tracking-tighter">Desconectar da conta</Text>
               </View>
             </TouchableOpacity>
           </View>
  );
}