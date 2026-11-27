import { View, FlatList, TouchableOpacity } from 'react-native';
import { Stack, Link, Href, router } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Color2 as Color} from '@/constants/styles';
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

interface MenuItem {
  id: string;
  title: string;
  description: string;
  href: Href;
  icon: LucideIcon;
  iconColor: string;
  bgColor: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: '1',
    title: 'Gestão de Frota',
    description: 'Veículos, motoristas e estado',
    href: '/(logged)/(admin)/(frota)' as Href,
    icon: Truck,
    iconColor: Color,
    bgColor: 'bg-blue-500/10',
  },
  {
    id: '2',
    title: 'Funcionários',
    description: 'Equipa, acessos e atividade',
    href: '/(logged)/(admin)/(funcionarios)' as Href,
    icon: Users,
    iconColor: Color,
    bgColor: 'bg-emerald-500/10',
  },
  {
    id: '3',
    title: 'Entregas',
    description: 'Monitorizar pedidos e rotas',
    href: '/(logged)/(admin)/(entregas)' as Href,
    icon: PackageCheck,
    iconColor: Color,
    bgColor: 'bg-amber-500/10',
  },
  {
    id: '4',
    title: 'Parceiros',
    description: 'Lojas e fornecedores',
    href: '/(logged)/(admin)/(parceiros)' as Href,
    icon: Handshake,
    iconColor: Color,
    bgColor: 'bg-purple-500/10',
  },
  {
    id: '5',
    title: 'Dados da Empresa',
    description: 'Informações comerciais e perfil',
    href: '/(logged)/(admin)/(empresa)' as Href,
    icon: Building2,
    iconColor: Color,
    bgColor: 'bg-cyan-500/10',
  },
  {
    id: '6',
    title: 'Definições do App',
    description: 'Tema, preferências e conta',
    href: '/(logged)/(admin)/(definicoes)' as Href,
    icon: Settings,
    iconColor: Color,
    bgColor: 'bg-slate-500/10',
  },
];

export default function Gerir() {
  const { user, logout} = useAuth();
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthorized, setIsAuthorized] = useState(false);
  
     useEffect(() => {
    const checkAuthorization = async () => {
      setIsLoading(true);
      try {
        const authorized:boolean = await verificaAutorizacao({ id: user?.id || '' });
        if(authorized){
          setIsAuthorized(authorized);
          console.log('Autorizado')
        }else{  
          logout(); 
        }
        
      } catch (error) {
        console.error('Erro inesperado ao verificar autorização:', error);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuthorization();

  }, [user?.id]);
  
    if (isLoading || !isAuthorized) {
      return (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={Color} size="large" />
        </View>
      );}

  return (
    <View className="flex-1 px-4 pt-4">
      <Stack.Screen
        options={{
          title: 'H Delivery',
          headerShadowVisible: false,
        }}
      />
      <View className="mb-4">
            <Text className="text-2xl font-black text-foreground">
              Painel de Gestão
            </Text>
      </View>

      <FlatList
        data={MENU_ITEMS}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
        columnWrapperStyle={{
          justifyContent: 'space-between',
          marginBottom: 14,
        }}

        renderItem={({ item }) => {
          const IconComponent = item.icon;

          return (
            <View className="w-[48%]">
              <Link href={item.href} asChild>
                <TouchableOpacity activeOpacity={0.75} className="flex-1">
                  <Card className="flex-1 justify-between border-border/60">
                    <CardHeader className="pb-3">
                      <View
                        className={`w-12 h-12 rounded-2xl items-center justify-center mb-3 ${item.bgColor}`}
                      >
                        <IconComponent size={24} color={item.iconColor} />
                      </View>
                      <CardTitle className="text-base font-bold">
                        {item.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <CardDescription className="text-xs leading-4">
                        {item.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </TouchableOpacity>
              </Link>
            </View>
          );
        }}
      />
    </View>
  );
}