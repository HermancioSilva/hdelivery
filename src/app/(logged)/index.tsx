import { View, FlatList, TouchableOpacity } from 'react-native';
import { Stack, Link, Href, router } from 'expo-router';
import { Text } from '@/components/ui/text';
import {Color} from '@/constants/styles';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Truck,
  Users,
  PackageCheck,
  Handshake,
  Building2,
  Settings,
  LucideIcon,
} from 'lucide-react-native';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/utils/supabase';
import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { verificaAutorizacao } from '@/constants/funcoes';
import VerificaEmp from '@/components/delivery/VerificaEmp';


const Index = () => {

  return (
    <View className='flex-1 justify-center items-center' >
      <VerificaEmp/>
    </View>
  )
}

export default Index;