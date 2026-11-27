import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { EmpresaDados } from '@/constants/interfaces';
import { Color } from '@/constants/styles';

export default function DescricaoEmpresa({empresa}:{empresa:EmpresaDados}) {

  const empresaDados = {
    nome: empresa?.nome,
    nif: empresa?.nif,
    descricao: empresa?.descricao,
    telefone: empresa?.contacto,
    endereco: empresa?.endereco,
  };

  return (
    <ScrollView 
      className="flex-1"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Bloco de Cabeçalho Institucional */}
      <View className="mb-6 mt-4 flex-row items-center justify-between">
        <View className="flex-1 pr-4">
          <Text className="text-2xl font-black text-white" style={{ color: Color }}>
            {empresaDados.nome}
          </Text>
          <Text className="text-xs font-bold opacity-40 uppercase tracking-widest mt-0.5 text-white">
            Perfil da Organização
          </Text>
        </View>
        <View className="w-12 h-12 rounded-full items-center justify-center bg-blue-950/30 border border-blue-500/10">
          <Ionicons name="business" size={22} color={Color} />
        </View>
      </View>

      {/* Grid / Lista de Informações em Cards Premium [30px] */}
      <View className="gap-y-4">
        
        {/* Card: Sobre / Descrição */}
        <View className="p-6 rounded-[30px] border border-zinc-800">
          <View className="flex-row items-center mb-3">
            <Ionicons name="document-text-outline" size={18} color={Color} />
            <Text className="text-xs font-black uppercase tracking-widest opacity-40 ml-2">
              Sobre a Empresa
            </Text>
          </View>
          <View className="h-[2px] w-8 mb-3 rounded-full" style={{ backgroundColor: Color + '40' }} />
          <Text className="text-sm font-medium leading-6 opacity-80">
            {empresaDados.descricao}
          </Text>
        </View>

        {/* Card: Dados Fiscais e Contactos */}
        <View className="p-6 rounded-[30px] border border-zinc-800 gap-y-4">
          
          {/* Linha: NIF */}
          <View className="flex-row items-start">
            <View className="w-8 h-8 rounded-xl items-center justify-center bg-zinc-800/60 mt-0.5">
              <Ionicons name="card-outline" size={16} color={Color} />
            </View>
            <View className="flex-1 ml-3">
              <Text className="text-[10px] font-black uppercase tracking-widest opacity-40">
                Identificação Fiscal (NIF)
              </Text>
              <Text className="text-sm font-bold mt-0.5">
                {empresaDados.nif}
              </Text>
            </View>
          </View>

          {/* Linha: Telefone */}
          <View className="flex-row items-start">
            <View className="w-8 h-8 rounded-xl items-center justify-center bg-zinc-800/60 mt-0.5">
              <Ionicons name="call-outline" size={16} color={Color} />
            </View>
            <View className="flex-1 ml-3">
              <Text className="text-[10px] font-black uppercase tracking-widest opacity-40">
                Contacto Telefónico
              </Text>
              <Text className="text-sm font-bold mt-0.5">
                {empresaDados.telefone || "Não parametrizado"}
              </Text>
            </View>
          </View>

          {/* Linha: Endereço */}
          <View className="flex-row items-start">
            <View className="w-8 h-8 rounded-xl items-center justify-center bg-zinc-800/60 mt-0.5">
              <Ionicons name="location-outline" size={16} color={Color} />
            </View>
            <View className="flex-1 ml-3">
              <Text className="text-[10px] font-black uppercase tracking-widest opacity-40">
                Sede / Localização
              </Text>
              <Text numberOfLines={2} className="text-sm font-bold mt-0.5 leading-5">
                {empresaDados.endereco || "Não parametrizado"}
              </Text>
            </View>
          </View>

        </View>

      </View>

    </ScrollView>
  );
}