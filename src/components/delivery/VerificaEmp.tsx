import { View, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Color } from '@/constants/styles';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Building2,
  Briefcase,
  ArrowRight,
} from 'lucide-react-native';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/utils/supabase';
import { useEffect, useState } from 'react';
import TerminarSessão from './TerminarSessão';
import VerEmp from './verificacoes/VerEmp';
import Verfunc from './verificacoes/VerFunc';

interface FuncaoInfo {
  id: string | number;
  slug: string;
  funcao: string;
}

interface VinculoFuncionario {
  funcionario_id: string | number;
  hd_empresa: string | number | null;
  funcao: FuncaoInfo | null;
}

interface VerificacaoAcessoResult {
  autorizacao: boolean;
  empresa_admin_id?: string | null;
  e_funcionario: boolean;
  funcionarios: VinculoFuncionario[];
}

export default function VerificaEmp() {

  return (
    <View className="flex-1 justify-center px-4 py-6">
      <View className="flex-1 px-4 py-6">
        <VerEmp/>
        <Verfunc/>
      </View>

        <View style={{width: '100%'}} className="justify-center items-center gap-4">
          <TerminarSessão />
        </View>
    </View>
  );
}