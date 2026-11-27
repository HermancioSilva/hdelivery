import React, { useState } from 'react';
import { View, FlatList, TouchableOpacity, Switch } from 'react-native';
import { Text } from '@/components/ui/text';
import { Color2 as Color } from '@/constants/styles';
import { useSettings } from '@/Context/SettingsContext'; // Importa o teu contexto global
import {useAuth} from '@/providers/AuthProvider';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Settings,
  Moon,
  Volume2,
  Bell,
  Globe,
  ShieldCheck,
  LogOut,
  Check,
} from 'lucide-react-native';

const IDIOMAS = ['Português (Angola)', 'Português (Portugal)', 'English'];

export default function DefinicoesScreen() {

  const {logout}=useAuth();

  // Consome os estados e funções reais do contexto global
  const {
    darkMode,
    setDarkMode,
    soundEnabled,
    setSoundEnabled,
    notificationsEnabled,
    setNotificationsEnabled,
    language,
    setLanguage,
    biometricsEnabled,
    setBiometricsEnabled,
  } = useSettings();

  // Estados locais para controlar a abertura dos modais
  const [modalIdiomaAberto, setModalIdiomaAberto] = useState(false);
  const [modalSegurancaAberto, setModalSegurancaAberto] = useState(false);
  const [modalSobreAberto, setModalSobreAberto] = useState(false);
  const [modalSessaoAberto, setModalSessaoAberto] = useState(false);

  const handleTerminarSessao = () => {
    // Lógica real de logout (ex: apagar tokens do SecureStore e redirecionar)
    logout();
    console.log('Sessão terminada. A redirecionar para login...');
    setModalSessaoAberto(false);
  };

  const DEFINICOES_ITEMS = [
    {
      id: '1',
      titulo: 'Modo Escuro',
      descricao: darkMode ? 'Tema escuro ativado' : 'Tema claro ativado',
      tipo: 'toggle' as const,
      valorToggle: darkMode,
      acaoToggle: () => setDarkMode(!darkMode),
      icone: Moon,
    },
    {
      id: '2',
      titulo: 'Sons de Alerta',
      descricao: soundEnabled ? 'Sons .wav ativos' : 'Silenciado',
      tipo: 'toggle' as const,
      valorToggle: soundEnabled,
      acaoToggle: () => setSoundEnabled(!soundEnabled),
      icone: Volume2,
    },
    {
      id: '3',
      titulo: 'Notificações Push',
      descricao: notificationsEnabled ? 'Receber alertas de frota' : 'Notificações desativadas',
      tipo: 'toggle' as const,
      valorToggle: notificationsEnabled,
      acaoToggle: () => setNotificationsEnabled(!notificationsEnabled),
      icone: Bell,
    },
    {
      id: '4',
      titulo: 'Idioma',
      descricao: language,
      tipo: 'modal' as const,
      acaoModal: () => setModalIdiomaAberto(true),
      icone: Globe,
    },
    {
      id: '5',
      titulo: 'Privacidade e Segurança',
      descricao: biometricsEnabled ? 'Biometria ativa' : 'Apenas PIN',
      tipo: 'modal' as const,
      acaoModal: () => setModalSegurancaAberto(true),
      icone: ShieldCheck,
    },
    {
      id: '6',
      titulo: 'Sobre o App',
      descricao: 'Versão 1.0.0 - H Delivery',
      tipo: 'modal' as const,
      acaoModal: () => setModalSobreAberto(true),
      icone: Settings,
    },
  ];

  return (
    <View className="flex-1 px-4 pt-4">
      {/* Cabeçalho */}
      <View className="mb-6">
        <Text className="text-2xl font-black text-foreground">
          Definições do App
        </Text>
        <Text className="text-xs text-muted-foreground mt-1">
          Alterações aplicadas instantaneamente no sistema
        </Text>
      </View>

      {/* Lista em FlatList de 2 Colunas */}
      <FlatList
        data={DEFINICOES_ITEMS}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        columnWrapperStyle={{
          justifyContent: 'space-between',
          marginBottom: 14,
        }}
        renderItem={({ item }) => {
          const IconComponent = item.icone;

          return (
            <View className="w-[48%]">
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  if (item.tipo === 'modal') {
                    item.acaoModal();
                  } else {
                    item.acaoToggle();
                  }
                }}
                className="flex-1"
              >
                <Card className="flex-1 justify-between border-border/60 p-1">
                  <CardHeader className="pb-2">
                    <View
                      className="w-12 h-12 rounded-2xl items-center justify-center mb-2"
                      style={{ backgroundColor: Color + '15' }}
                    >
                      <IconComponent size={24} color={Color} />
                    </View>
                    <CardTitle className="text-sm font-bold text-foreground" numberOfLines={1}>
                      {item.titulo}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 pb-3 flex-row items-center justify-between">
                    <CardDescription className="text-[11px] leading-4 text-muted-foreground font-medium flex-1 mr-2" numberOfLines={2}>
                      {item.descricao}
                    </CardDescription>
                    {item.tipo === 'toggle' && (
                      <Switch
                        value={item.valorToggle}
                        onValueChange={item.acaoToggle}
                        trackColor={{ false: '#767577', true: Color + '80' }}
                        thumbColor={item.valorToggle ? Color : '#f4f3f4'}
                      />
                    )}
                  </CardContent>
                </Card>
              </TouchableOpacity>
            </View>
          );
        }}
        ListFooterComponent={
          <View className="mt-4 mb-8">
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setModalSessaoAberto(true)}
              className="w-full flex-row items-center justify-center py-4 rounded-2xl bg-red-500/10 border border-red-500/20"
            >
              <LogOut size={18} color="#ef4444" />
              <Text className="text-red-500 font-bold text-sm ml-2">Terminar Sessão</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* --- MODAL: IDIOMA --- */}
      <AlertDialog open={modalIdiomaAberto} onOpenChange={setModalIdiomaAberto}>
        <AlertDialogContent className="w-[90%] rounded-3xl p-6 bg-card border border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-black text-foreground">
              Selecionar Idioma
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground mt-1">
              A alteração será aplicada de imediato na interface.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <View className="my-4 gap-2">
            {IDIOMAS.map((lang) => (
              <TouchableOpacity
                key={lang}
                onPress={() => {
                  setLanguage(lang);
                  setModalIdiomaAberto(false);
                }}
                className={`p-3 rounded-xl border flex-row items-center justify-between ${
                  language === lang ? 'border-primary bg-primary/10' : 'border-border'
                }`}
              >
                <Text className={`text-xs font-bold ${language === lang ? 'text-primary' : 'text-foreground'}`}>
                  {lang}
                </Text>
                {language === lang && <Check size={16} color={Color} />}
              </TouchableOpacity>
            ))}
          </View>
        </AlertDialogContent>
      </AlertDialog>

      {/* --- MODAL: SEGURANÇA --- */}
      <AlertDialog open={modalSegurancaAberto} onOpenChange={setModalSegurancaAberto}>
        <AlertDialogContent className="w-[90%] rounded-3xl p-6 bg-card border border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-black text-foreground">
              Privacidade e Segurança
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground mt-1">
              Definições de acesso biométrico ao aplicativo.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <View className="my-4">
            <View className="flex-row items-center justify-between p-3 rounded-xl border border-border bg-muted/20">
              <View className="flex-1 mr-2">
                <Text className="text-xs font-bold text-foreground">Validação Biométrica</Text>
                <Text className="text-[11px] text-muted-foreground">Exigir impressão digital ao abrir</Text>
              </View>
              <Switch
                value={biometricsEnabled}
                onValueChange={setBiometricsEnabled}
                trackColor={{ false: '#767577', true: Color + '80' }}
                thumbColor={biometricsEnabled ? Color : '#f4f3f4'}
              />
            </View>
          </View>

          <AlertDialogFooter className="flex-row justify-end">
            <AlertDialogCancel
              onPress={() => setModalSegurancaAberto(false)}
              className="rounded-xl px-5 py-3 border border-border"
            >
              <Text className="text-foreground font-bold text-xs">Guardar</Text>
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* --- MODAL: SOBRE --- */}
      <AlertDialog open={modalSobreAberto} onOpenChange={setModalSobreAberto}>
        <AlertDialogContent className="w-[90%] rounded-3xl p-6 bg-card border border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-black text-foreground">
              H Delivery - Informações
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground mt-1">
              Plataforma de gestão de frotas e entregas desenvolvida por Exodus ScyTech.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="flex-row justify-end mt-4">
            <AlertDialogCancel
              onPress={() => setModalSobreAberto(false)}
              className="rounded-xl px-5 py-3 border border-border"
            >
              <Text className="text-foreground font-bold text-xs">Fechar</Text>
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* --- MODAL: TERMINAR SESSÃO --- */}
      <AlertDialog open={modalSessaoAberto} onOpenChange={setModalSessaoAberto}>
        <AlertDialogContent className="w-[90%] rounded-3xl p-6 bg-card border border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-black text-foreground">
              Terminar Sessão
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground mt-1">
              Deseja realmente terminar a sessão atual?
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="flex-row justify-end gap-2 mt-4">
            <AlertDialogCancel className="rounded-xl px-4 py-3 border border-border">
              <Text className="text-muted-foreground font-bold text-xs">Cancelar</Text>
            </AlertDialogCancel>
            <TouchableOpacity
              onPress={handleTerminarSessao}
              className="rounded-xl px-5 py-3 bg-red-500 items-center justify-center"
            >
              <Text className="text-white font-bold text-xs">Sim, Sair</Text>
            </TouchableOpacity>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}