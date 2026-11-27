import React, { useState } from 'react';
import { View, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import { Text } from '@/components/ui/text';
import { Color2 as Color } from '@/constants/styles';
import {
  Card,
  CardContent,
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
  Store,
  Utensils,
  ShoppingBag,
  Pill,
  Smartphone,
  MapPin,
  Phone,
  CheckCircle2,
  XCircle,
} from 'lucide-react-native';

interface Parceiro {
  id: string;
  nome: string;
  categoria: 'Restaurante' | 'Supermercado' | 'Farmácia' | 'Loja' | 'Outro';
  localizacao: string;
  contacto: string;
  associado: boolean;
}

export default function ParceirosScreen() {
  const [parceiros, setParceiros] = useState<Parceiro[]>([
    { id: '1', nome: 'Supermercado Kero', categoria: 'Supermercado', localizacao: 'Talatona, Luanda', contacto: '+244 923 111 222', associado: true },
    { id: '2', nome: 'Restaurante Luanda', categoria: 'Restaurante', localizacao: 'Mutamba, Luanda', contacto: '+244 924 333 444', associado: true },
    { id: '3', nome: 'Farmácia Global', categoria: 'Farmácia', localizacao: 'Maianga, Luanda', contacto: '+244 925 555 666', associado: false },
    { id: '4', nome: 'TechStore Angola', categoria: 'Loja', localizacao: 'Kilamba, Luanda', contacto: '+244 926 777 888', associado: false },
  ]);

  const [parceiroSelecionado, setParceiroSelecionado] = useState<Parceiro | null>(null);
  const [modalDetalhesAberto, setModalDetalhesAberto] = useState(false);

  const abrirDetalhesParceiro = (parceiro: Parceiro) => {
    setParceiroSelecionado(parceiro);
    setModalDetalhesAberto(true);
  };

  const handleAlternarAssociacao = () => {
    if (!parceiroSelecionado) return;

    setParceiros(
      parceiros.map((p) =>
        p.id === parceiroSelecionado.id
          ? { ...p, associado: !p.associado }
          : p
      )
    );
    setModalDetalhesAberto(false);
  };

  const getIconeCategoria = (categoria: string) => {
    switch (categoria) {
      case 'Restaurante':
        return Utensils;
      case 'Supermercado':
        return ShoppingBag;
      case 'Farmácia':
        return Pill;
      case 'Loja':
        return Smartphone;
      default:
        return Store;
    }
  };

  return (
    <View className="flex-1 px-4 pt-4">
      {/* Cabeçalho */}
      <View className="mb-6">
        <Text className="text-2xl font-black text-foreground">
          Parceiros de Entregas
        </Text>
        <Text className="text-xs text-muted-foreground mt-1">
          Selecione e gira os estabelecimentos associados à sua rede
        </Text>
      </View>

      {/* Lista de Parceiros em FlatList de 2 Colunas */}
      <FlatList
        data={parceiros}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
        columnWrapperStyle={{
          justifyContent: 'space-between',
          marginBottom: 14,
        }}
        renderItem={({ item }) => {
          const IconComponent = getIconeCategoria(item.categoria);

          return (
            <View className="w-[48%]">
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => abrirDetalhesParceiro(item)}
                className="flex-1"
              >
                <Card className="flex-1 justify-between border-border/60 p-1">
                  <CardHeader className="pb-2">
                    <View className="flex-row items-center justify-between mb-2">
                      <View
                        className="w-10 h-10 rounded-xl items-center justify-center"
                        style={{ backgroundColor: Color + '15' }}
                      >
                        <IconComponent size={20} color={Color} />
                      </View>
                      <Text
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          item.associado
                            ? 'text-emerald-600 bg-emerald-500/15'
                            : 'text-muted-foreground bg-muted'
                        }`}
                      >
                        {item.associado ? 'Associado' : 'Disponível'}
                      </Text>
                    </View>
                    <CardTitle className="text-sm font-bold text-foreground" numberOfLines={1}>
                      {item.nome}
                    </CardTitle>
                    <Text className="text-xs font-semibold text-primary mt-0.5">
                      {item.categoria}
                    </Text>
                  </CardHeader>
                  <CardContent className="pt-0 pb-3 gap-1">
                    <View className="flex-row items-center">
                      <MapPin size={12} color="#888" />
                      <Text className="text-[11px] text-muted-foreground ml-1" numberOfLines={1}>
                        {item.localizacao}
                      </Text>
                    </View>
                    <View className="flex-row items-center">
                      <Phone size={12} color="#888" />
                      <Text className="text-[11px] text-muted-foreground ml-1" numberOfLines={1}>
                        {item.contacto}
                      </Text>
                    </View>
                  </CardContent>
                </Card>
              </TouchableOpacity>
            </View>
          );
        }}
      />

      {/* Modal de Detalhes e Gestão de Associação */}
      <AlertDialog open={modalDetalhesAberto} onOpenChange={setModalDetalhesAberto}>
        <AlertDialogContent className="w-[90%] rounded-3xl p-6 bg-card border border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-black text-foreground">
              {parceiroSelecionado?.nome}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground mt-1">
              Categoria: {parceiroSelecionado?.categoria} • {parceiroSelecionado?.localizacao}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <View className="my-4 gap-3">
            <View className="p-3 rounded-xl border border-border bg-muted/20 flex-row items-center justify-between">
              <View>
                <Text className="text-xs font-bold text-foreground">Estado da Parceria</Text>
                <Text className="text-[11px] text-muted-foreground">
                  {parceiroSelecionado?.associado ? 'A receber pedidos desta loja' : 'Parceria inativa no momento'}
                </Text>
              </View>
              {parceiroSelecionado?.associado ? (
                <CheckCircle2 size={20} color="#10b981" />
              ) : (
                <XCircle size={20} color="#888" />
              )}
            </View>
          </View>

          <AlertDialogFooter className="flex-row justify-between items-center mt-2">
            <AlertDialogCancel className="rounded-xl px-3 py-2.5 border border-border">
              <Text className="text-xs font-bold text-muted-foreground">Fechar</Text>
            </AlertDialogCancel>

            <AlertDialogAction
              onPress={handleAlternarAssociacao}
              className={`rounded-xl px-4 py-2.5 ${
                parceiroSelecionado?.associado ? 'bg-red-500' : ''
              }`}
              style={!parceiroSelecionado?.associado ? { backgroundColor: Color } : {}}
            >
              <Text className="text-white text-xs font-bold">
                {parceiroSelecionado?.associado ? 'Desassociar Loja' : 'Associar Loja'}
              </Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}