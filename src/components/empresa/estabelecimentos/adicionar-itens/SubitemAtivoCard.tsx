import Imagem from '@/components/inicio/outros/Imagem';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Color } from '@/constants/styles';
import Feather from '@expo/vector-icons/Feather';
import { View } from 'react-native';

export type TipoAtendimento = 'local' | 'domicilio' | 'ambos';
export type TempoUnidade = 'minutos' | 'horas' | 'dias';

export interface SubItemAtivo {
  id: number;
  preco: number;
  item_id: number;
  nome: string;
  descricao: string;
  imagem: string;
  tipo_atendimento: TipoAtendimento;
  tempo_estimado_valor?: number | null;
  tempo_estimado_unidade?: TempoUnidade | null;
}

interface SubitemAtivoCardProps {
  subitem: SubItemAtivo;
  onEdit: (subitem: SubItemAtivo) => void;
  onRemove: (id: number, nome: string) => void;
  obterIniciais: (nome: string) => string;
}

export function SubitemAtivoCard({ subitem, onEdit, onRemove, obterIniciais }: SubitemAtivoCardProps) {
  const formatarAtendimentoBadge = (tipo: TipoAtendimento, valor?: number | null, unidade?: TempoUnidade | null) => {
    const icones: Record<TipoAtendimento, string> = {
      local: '📍 No local',
      domicilio: '🚗 A domicílio',
      ambos: '🔄 Local & Domicílio',
    };

    const textoBase = icones[tipo] || '📍 No local';
    if (!valor || !unidade) return textoBase;
    return `${textoBase} • ~${valor} ${unidade}`;
  };

  return (
    <View className="bg-muted/40 border border-border/60 rounded-xl p-3 flex-row items-start justify-between">
      <View className="flex-row items-start gap-3 flex-1 mr-2">
        <View className="w-11 h-11 rounded-xl bg-border justify-center items-center overflow-hidden mt-0.5">
          {subitem.imagem ? (
            <Imagem w={44} y={44} r={12} c={Color} url={subitem.imagem} />
          ) : (
            <Text className="text-xs font-bold text-muted-foreground">{obterIniciais(subitem.nome)}</Text>
          )}
        </View>
        <View className="flex-1">
          <Text className="text-sm font-semibold text-white" numberOfLines={1}>{subitem.nome}</Text>
          <Text className="text-xs text-muted-foreground mb-1" numberOfLines={1}>
            {subitem.descricao}
          </Text>
          
          <View className="flex-row items-center gap-2 mt-0.5">
            <Text className="text-xs font-bold text-emerald-400">Kz {subitem.preco.toFixed(2)}</Text>
            <View className="bg-primary/20 px-2 py-0.5 rounded-full border border-primary/30">
              <Text className="text-[10px] text-primary-foreground font-medium">
                {formatarAtendimentoBadge(subitem.tipo_atendimento, subitem.tempo_estimado_valor, subitem.tempo_estimado_unidade)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View className="flex-row gap-1.5 items-center mt-0.5">
        <Button 
          size="sm" 
          variant="outline" 
          className="h-8 w-8 p-0 rounded-lg justify-center items-center" 
          onPress={() => onEdit(subitem)}
        >
          <Feather name="edit-2" size={12} className="text-foreground" />
        </Button>

        <Button 
          size="sm" 
          variant="destructive" 
          className="h-8 w-8 p-0 rounded-lg justify-center items-center" 
          onPress={() => onRemove(subitem.id, subitem.nome)}
        >
          <Feather name="trash-2" size={12} color="white" />
        </Button>
      </View>
    </View>
  );
}