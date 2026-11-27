import Imagem from '@/components/inicio/outros/Imagem';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Color } from '@/constants/styles';
import Feather from '@expo/vector-icons/Feather';
import { View } from 'react-native';

export interface ItemGlobal {
  id: number;
  nome: string;
  descricao: string;
  tipo: string;
  imagem: string;
  palavras_chaves: string;
  categoria: string;
}

interface ItemGlobalCardProps {
  item: ItemGlobal;
  onSelect: (item: ItemGlobal) => void;
  obterIniciais: (nome: string) => string;
}

export function ItemGlobalCard({ item, onSelect, obterIniciais }: ItemGlobalCardProps) {
  return (
    <View className="bg-muted/20 border border-border/40 rounded-xl p-3 w-[200px] gap-2.5 justify-between">
      <View className="gap-2">
        <View className="w-full h-28 rounded-lg bg-border justify-center items-center overflow-hidden">
          {item.imagem ? (
            <Imagem w={176} y={112} r={8} c={Color} url={item.imagem} />
          ) : (
            <Text className="text-[14px] font-bold text-muted-foreground">{obterIniciais(item.nome)}</Text>
          )}
        </View>
        <View className="gap-0.5">
          <Text className="text-sm font-semibold text-white" numberOfLines={1}>{item.nome}</Text>
          <Text className="text-xs text-muted-foreground h-8" numberOfLines={2}>
            {item.descricao || 'Sem descrição.'}
          </Text>
        </View>
      </View>

      <Button 
        size="sm" 
        variant="secondary" 
        className="h-9 rounded-lg flex-row items-center justify-center gap-1.5 w-full" 
        onPress={() => onSelect(item)}
      >
        <Feather name="plus" size={14} />
        <Text className="text-xs font-semibold">Configurar & Ativar</Text>
      </Button>
    </View>
  );
}