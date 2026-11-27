import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import Feather from '@expo/vector-icons/Feather';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';

export type ModoModal = 'criar' | 'editar';
export type TipoAtendimento = 'local' | 'domicilio' | 'ambos';
export type TempoUnidade = 'minutos' | 'horas' | 'dias';

interface ConfigurarSubitemModalProps {
  visivel: boolean;
  modo: ModoModal;
  itemOuSubitem: any;
  preco: string;
  setPreco: (val: string) => void;
  tipoAtendimento: TipoAtendimento;
  setTipoAtendimento: (val: TipoAtendimento) => void;
  tempoValor: string;
  setTempoValor: (val: string) => void;
  tempoUnidade: TempoUnidade;
  setTempoUnidade: (val: TempoUnidade) => void;
  salvando: boolean;
  onClose: () => void;
  onSave: () => void;
  obterIniciais: (nome: string) => string;
}

export function ConfigurarSubitemModal({
  visivel,
  modo,
  itemOuSubitem,
  preco,
  setPreco,
  tipoAtendimento,
  setTipoAtendimento,
  tempoValor,
  setTempoValor,
  tempoUnidade,
  setTempoUnidade,
  salvando,
  onClose,
  onSave,
  obterIniciais,
}: ConfigurarSubitemModalProps) {
  if (!itemOuSubitem) return null;

  const nome = itemOuSubitem.nome || 'Item sem nome';
  const imagem = itemOuSubitem.imagem;

  return (
    <Dialog open={visivel} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px] w-[92%] p-5 rounded-3xl bg-card border border-border shadow-2xl">
        <KeyboardAvoidingView
          enabled
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 50}
        >
          {/* CABEÇALHO */}
          <DialogHeader className="items-start gap-1 pb-3 border-b border-border/40">
            <DialogTitle className="text-lg font-bold text-card-foreground">
              {modo === 'criar' ? 'Ativar Item na Filial' : 'Editar Subitem'}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {modo === 'criar'
                ? 'Defina o preço e condições de atendimento para esta filial.'
                : 'Ajuste os valores cadastrados para este subitem.'}
            </DialogDescription>
          </DialogHeader>

          {/* CORPO DO FORMULÁRIO */}
          <ScrollView
            style={{maxWidth:300, width:290,marginBottom:10}}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            className="max-h-[490px] my-2"
          >
            <View className="gap-4 pr-1 py-1">
              {/* CARD DO ITEM SELECIONADO */}
              <View className="flex-row items-center gap-3 p-3 rounded-2xl bg-muted/40 border border-border/50">
                {imagem ? (
                  <Image source={{ uri: imagem }} className="w-12 h-12 rounded-xl" />
                ) : (
                  <View className="w-12 h-12 rounded-xl bg-primary/15 items-center justify-center">
                    <Text className="text-xs font-bold text-primary">
                      {obterIniciais(nome)}
                    </Text>
                  </View>
                )}
                <View className="flex-1">
                  <Text className="font-bold text-sm text-card-foreground" numberOfLines={1}>
                    {nome}
                  </Text>
                  <Text className="text-xs text-muted-foreground" numberOfLines={1}>
                    {itemOuSubitem.descricao || 'Sem descrição'}
                  </Text>
                </View>
              </View>

              {/* CAMPO: PREÇO (KZ) */}
              <View className="gap-1.5">
                <Label className="text-xs font-bold text-card-foreground">Preço (Kz) *</Label>
                <Input
                  placeholder="Ex: 5000"
                  keyboardType="numeric"
                  value={preco}
                  onChangeText={setPreco}
                  className="h-11 bg-background border-input text-foreground rounded-xl"
                />
              </View>

              {/* CAMPO: MODALIDADE DE ATENDIMENTO */}
              <View className="gap-1.5">
                <Label className="text-xs font-bold text-card-foreground">Modalidade de Atendimento</Label>
                <View className="flex-row gap-2">
                  {[
                    { key: 'local', label: 'Local', icon: 'map-pin' as const },
                    { key: 'domicilio', label: 'Domicílio', icon: 'home' as const },
                    { key: 'ambos', label: 'Ambos', icon: 'check-circle' as const },
                  ].map((opt) => {
                    const ativo = tipoAtendimento === opt.key;
                    return (
                      <TouchableOpacity
                        key={opt.key}
                        activeOpacity={0.8}
                        onPress={() => setTipoAtendimento(opt.key as TipoAtendimento)}
                        className={`flex-1 flex-row items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border ${
                          ativo
                            ? 'bg-primary border-primary'
                            : 'bg-muted/30 border-border/60'
                        }`}
                      >
                        <Feather
                          name={opt.icon}
                          size={13}
                          color={ativo ? '#ffffff' : '#a1a1aa'}
                        />
                        <Text
                          className={`text-xs ${
                            ativo
                              ? 'text-primary-foreground font-bold'
                              : 'text-muted-foreground font-medium'
                          }`}
                        >
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* CAMPO: TEMPO ESTIMADO (VALOR + UNIDADE) */}
              <View className="gap-1.5 pb-2">
                <Label className="text-xs font-bold text-card-foreground">Tempo Estimado (Opcional)</Label>
                <View className="flex-row gap-2">
                  <Input
                    placeholder="Ex: 30"
                    keyboardType="numeric"
                    value={tempoValor}
                    onChangeText={setTempoValor}
                    className="flex-1 h-11 bg-background border-input text-foreground rounded-xl"
                  />
                  <View className="flex-1 flex-row gap-1 bg-muted/40 p-1 rounded-xl border border-border/50 items-center">
                    {(['minutos', 'horas', 'dias'] as TempoUnidade[]).map((unidade) => {
                      const ativo = tempoUnidade === unidade;
                      return (
                        <TouchableOpacity
                          key={unidade}
                          activeOpacity={0.8}
                          onPress={() => setTempoUnidade(unidade)}
                          className={`flex-1 items-center justify-center py-2 rounded-lg ${
                            ativo ? 'bg-primary' : 'bg-transparent'
                          }`}
                        >
                          <Text
                            className={`text-[10px] capitalize ${
                              ativo
                                ? 'text-primary-foreground font-bold'
                                : 'text-muted-foreground font-medium'
                            }`}
                          >
                            {unidade.slice(0, 3)}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* RODAPÉ E AÇÕES */}
          <DialogFooter className="flex-row justify-end gap-2 pt-3 border-t border-border/40">
            <Button variant="outline" onPress={onClose} disabled={salvando} className="rounded-xl border-border">
              <Text className="text-foreground font-medium">Cancelar</Text>
            </Button>
            <Button onPress={onSave} disabled={salvando} className="rounded-xl bg-primary">
              {salvando ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text className="text-primary-foreground font-bold">
                  {modo === 'criar' ? 'Ativar Item' : 'Salvar Alterações'}
                </Text>
              )}
            </Button>
          </DialogFooter>
        </KeyboardAvoidingView>
      </DialogContent>
    </Dialog>
  );
}