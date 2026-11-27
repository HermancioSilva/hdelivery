import { Button } from '@/components/ui/button';
import { CustomButton } from '@/components/ui/custom-button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { supabase } from '@/utils/supabase';
import { useEffect, useState } from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';

interface Props {
  visible: boolean;
  onClose: () => void;
  onAplicar: (filtros: { precoMin: string; precoMax: string; shoppingId: string }) => void;
  filtroAtual: { precoMin: string; precoMax: string; shoppingId: string };
}

export default function FiltrosModal({ visible, onClose, onAplicar, filtroAtual }: Props) {
  const [precoMin, setPrecoMin] = useState(filtroAtual.precoMin);
  const [precoMax, setPrecoMax] = useState(filtroAtual.precoMax);
  const [shoppingId, setShoppingId] = useState(filtroAtual.shoppingId);
  const [shoppings, setShoppings] = useState<{ id: string; nome: string }[]>([]);

  // Carrega a lista de shoppings/centros comerciais disponíveis
  useEffect(() => {
    async function fetchShoppings() {
      const { data, error } = await supabase
        .from('shoppings')
        .select('id, nome')
      
      if (!error && data) {
        setShoppings(data);
      }
    }
    if (visible) {
      fetchShoppings();
      setPrecoMin(filtroAtual.precoMin);
      setPrecoMax(filtroAtual.precoMax);
      setShoppingId(filtroAtual.shoppingId);
    }
  }, [visible]);

  const handleLimpar = () => {
    setPrecoMin('');
    setPrecoMax('');
    setShoppingId('');
    onAplicar({ precoMin: '', precoMax: '', shoppingId: '' });
    onClose();
  };

  const handleSalvar = () => {
    onAplicar({ precoMin, precoMax, shoppingId });
    onClose();
  };

  return (
    <Dialog open={visible} onOpenChange={(isOpen) => { if (!isOpen) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Filtros Avançados</DialogTitle>
        </DialogHeader>

        <ScrollView showsVerticalScrollIndicator={false} className="my-2 max-h-[60vh]">
          {/* Secção de Preços */}
          <View className="mb-6">
            <Text className="text-sm font-semibold mb-3 text-muted-foreground">Faixa de Preço</Text>
            <View className="flex-row items-center gap-3">
              <View className="flex-1">
                <Input
                  placeholder="Mínimo"
                  keyboardType="numeric"
                  value={precoMin}
                  onChangeText={setPrecoMin}
                />
              </View>
              <Text className="text-muted-foreground">-</Text>
              <View className="flex-1">
                <Input
                  placeholder="Máximo"
                  keyboardType="numeric"
                  value={precoMax}
                  onChangeText={setPrecoMax}
                  style={{ color: 'white' }}
                />
              </View>
            </View>
          </View>

          {/* Secção de Shoppings / Centros Comerciais */}
          <View className="mb-4">
            <Text className="text-sm font-semibold mb-3 text-muted-foreground">Centro Comercial / Shopping</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => setShoppingId('')}
                className={`mr-2 px-4 py-2 rounded-full border ${
                  shoppingId === '' ? 'bg-primary border-primary' : 'bg-muted/10 border-border/40'
                }`}
              >
                <Text className={`text-xs ${shoppingId === '' ? 'text-white font-bold' : 'text-muted-foreground'}`}>
                  Todos
                </Text>
              </TouchableOpacity>
              {shoppings.map((shop) => {
                const isSelected = shoppingId === shop.id;
                return (
                  <TouchableOpacity
                    key={shop.id}
                    onPress={() => setShoppingId(shop.id)}
                    className={`mr-2 px-4 py-2 rounded-full border ${
                      isSelected ? 'bg-primary border-primary' : 'bg-muted/10 border-border/40'
                    }`}
                  >
                    <Text className={`text-xs ${isSelected ? 'text-white font-bold' : 'text-muted-foreground'}`}>
                      {shop.nome}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </ScrollView>

        <DialogFooter className="flex-row gap-3 pt-2">
          <Button variant="outline" style={{width:'50%', height:55}} onPress={handleLimpar}>
            <Text>Limpar</Text>
          </Button>
          <CustomButton style={{width:'50%', height:55}} title='Aplicar' onPress={handleSalvar} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}