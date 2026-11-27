import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { EmpresaDados } from '@/constants/interfaces';
import { supabase } from '@/utils/supabase';
import Feather from '@expo/vector-icons/Feather';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, View } from 'react-native';

interface UpdateEmpresaPayload {
  nome: string;
  nif: string;
  contacto: string;
  endereco: string;
  descricao: string;
}

async function updateEmpresaApi(id: string, payload: UpdateEmpresaPayload) {
  const { data, error } = await supabase
    .from('empresa')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data as EmpresaDados;
}

export function DialogEditarEmpresa({ empresa }: { empresa: EmpresaDados }) {
  const queryClient = useQueryClient();

  const [nome, setNome] = useState(empresa?.nome || '');
  const [nif, setNif] = useState(empresa?.nif || '');
  const [contacto, setContacto] = useState(empresa?.contacto || '');
  const [localizacao, setLocalizacao] = useState(empresa?.endereco || '');
  const [descricao, setDescricao] = useState(empresa?.descricao || '');
  const [open, setOpen] = useState(false);

  // Mantém os campos sincronizados se a prop empresa mudar externa ou via cache
  useEffect(() => {
    if (empresa) {
      setNome(empresa.nome || '');
      setNif(empresa.nif || '');
      setContacto(empresa.contacto || '');
      setLocalizacao(empresa.endereco || '');
      setDescricao(empresa.descricao || '');
    }
  }, [empresa]);

  // Mutação do TanStack Query
  const mutation = useMutation({
    mutationFn: (payload: UpdateEmpresaPayload) => updateEmpresaApi(empresa.id, payload),
    onSuccess: (dadosAtualizados) => {
      // 1. Atualiza o cache especifico da empresa imediatamente
      queryClient.setQueryData(['empresa', empresa.id], dadosAtualizados);

      // 2. Invalida queries relacionadas (como listas de empresas ou estabelecimentos)
      queryClient.invalidateQueries({ queryKey: ['empresa'] });
      queryClient.invalidateQueries({ queryKey: ['estabelecimento'] });

      Alert.alert('Sucesso', 'Os dados da empresa foram atualizados com sucesso!');
      setOpen(false);
    },
    onError: (error: any) => {
      console.error('Erro ao atualizar empresa:', error);
      Alert.alert('Erro', error.message || 'Não foi possível atualizar as informações.');
    },
  });

  const handleSalvarAlteracoes = () => {
    if (!nome.trim() || !nif.trim()) {
      Alert.alert('Atenção', 'O Nome da Empresa e o NIF são campos obrigatórios.');
      return;
    }

    mutation.mutate({
      nome: nome.trim(),
      nif: nif.trim(),
      contacto: contacto.trim(),
      endereco: localizacao.trim(),
      descricao: descricao.trim(),
    });
  };

  const isPending = mutation.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex-row gap-2">
          <Feather name="edit-2" size={14} className="text-foreground" />
          <Label className="cursor-pointer">Dados da Empresa</Label>
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Empresa</DialogTitle>
          <DialogDescription>
            Atualize as informações comerciais da sua empresa.
          </DialogDescription>
        </DialogHeader>

        <ScrollView className="max-h-[450px] pr-2" showsVerticalScrollIndicator={false}>
          <View className="gap-4 py-4">
            {/* Campo: Nome da Empresa */}
            <View className="gap-2">
              <Label nativeID="nome">Nome da Empresa</Label>
              <Input
                aria-labelledby="nome"
                placeholder="Ex: Exodus ScyTech"
                value={nome}
                onChangeText={setNome}
                editable={!isPending}
              />
            </View>

            {/* Campo: NIF */}
            <View className="gap-2">
              <Label nativeID="nif">NIF</Label>
              <Input
                aria-labelledby="nif"
                placeholder="Ex: 500123456"
                keyboardType="numeric"
                value={nif}
                onChangeText={setNif}
                editable={!isPending}
              />
            </View>

            {/* Campo: Contacto */}
            <View className="gap-2">
              <Label nativeID="contacto">Contacto</Label>
              <Input
                aria-labelledby="contacto"
                placeholder="Ex: 923000000"
                keyboardType="phone-pad"
                value={contacto}
                onChangeText={setContacto}
                editable={!isPending}
              />
            </View>

            {/* Campo: Localização */}
            <View className="gap-2">
              <Label nativeID="localizacao">Localização</Label>
              <Input
                aria-labelledby="localizacao"
                placeholder="Ex: Luanda, Angola"
                value={localizacao}
                onChangeText={setLocalizacao}
                editable={!isPending}
              />
            </View>

            {/* Campo: Descrição */}
            <View className="gap-2">
              <Label nativeID="descricao">Descrição</Label>
              <Textarea
                aria-labelledby="descricao"
                placeholder="Breve resumo sobre a empresa..."
                numberOfLines={4}
                value={descricao}
                onChangeText={setDescricao}
                editable={!isPending}
              />
            </View>
          </View>
        </ScrollView>

        <DialogFooter className="mt-4">
          <Button
            className="w-full flex-row items-center justify-center"
            onPress={handleSalvarAlteracoes}
            disabled={isPending || !nome.trim() || !nif.trim()}
          >
            {isPending ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Label className="text-primary-foreground cursor-pointer">Salvar Alterações</Label>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}