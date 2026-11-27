import { Text } from '@/components/ui/text';
import { Estabelecimento } from '@/constants/interfaces';
import { Color } from '@/constants/styles';
import Feather from '@expo/vector-icons/Feather';
import { Link } from 'expo-router';
import { Linking, Platform, ScrollView, TouchableOpacity, View } from 'react-native';
import { TextoCopiavel } from '../fucoesFaceis/TextoCopiavel';
import Imagem from '../inicio/outros/Imagem';
import NavegacaoButtons from '../inicio/outros/NavegacaoButtons';
import SocialButtons from '../inicio/outros/SocialButtons';

export function CardEstabelecimento({ estabelecimento }: { estabelecimento: Estabelecimento }) {
  if (!estabelecimento) return null;

  const ImagemUrl = estabelecimento.logo_url ? estabelecimento.logo_url : estabelecimento?.empresa?.logo_url || null;

  // Função para abrir o mapa nativo do dispositivo com a latitude e longitude
  const handleAbrirMapa = () => {
    if (!estabelecimento.latitude || !estabelecimento.longitude) return;

    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${estabelecimento.latitude},${estabelecimento.longitude}`;
    const label = encodeURIComponent(estabelecimento.nome);
    
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`,
    });

    if (url) {
      Linking.openURL(url).catch((err) => console.error('Erro ao abrir o mapa:', err));
    }
  };

  return (
    <View className="bg-muted/10 border border-border/40 rounded-2xl p-4 gap-4 shadow-sm shadow-black/5">
      
      {/* Cabeçalho do Estabelecimento */}
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-row flex-1 items-center gap-3">
          {/* Logo compacta de 52px */}
          <Imagem w={52} y={52} r={12} url={ImagemUrl} c={Color} />
          
          <View className="flex-1">
            <View className="flex-row items-center gap-1">
            <Text style={{ color: Color }} className="font-bold text-base justify-center leading-tight">
              {estabelecimento.nome} |
            </Text>
            <TextoCopiavel texto={ `${estabelecimento?.codigo_estab}` } />
            </View>
            <Text className="text-xs text-muted-foreground/80 font-medium mt-0.5">
              {estabelecimento.empresa?.nome || 'Empresa parceira'}
            </Text>
          </View>

        </View>

        {/* Indicador de Estado se visível */}
        {estabelecimento.visivel && (
          <View className="bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/20">
            <Text className="text-[10px] text-emerald-500 font-semibold uppercase tracking-wider">Aberto</Text>
          </View>
        )}
      </View>

      {/* Descrição */}
      <View>
        {estabelecimento.descricao ? (
          <Text className="text-sm text-muted-foreground/90 leading-relaxed font-normal">
            {estabelecimento.descricao}
          </Text>
        ) : (
          <Text className="text-xs text-muted-foreground/45 italic">
            Sem descrição disponível.
          </Text>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2">
          {estabelecimento.whatsapp ? (
            <SocialButtons nom={estabelecimento.nome} tipo='whatsapp' valor={estabelecimento.whatsapp} />
          ) : (
            <Text className="text-xs text-muted-foreground/45 italic">
              Sem WhatsApp disponível.
            </Text>
          )}

          {estabelecimento.telefone ? (
            <SocialButtons nom={estabelecimento.nome} tipo='telefone' valor={estabelecimento?.telefone} />
          ) : (
            <Text className="text-xs text-muted-foreground/45 italic">
              Sem Telefone disponível.
            </Text>
          )}
        </View>
      </ScrollView>

      {/* Rodapé: Endereço, Botão de Navegação e Botão do Catálogo */}
      {estabelecimento.visivel && (
        <View className="pt-3 border-t border-border/10 gap-3 mt-1">
          
          <View className="flex-row items-center justify-between">
            {/* Endereço Físico */}
            <View className="flex-row items-center gap-1.5 flex-1 pr-2">
              <Feather name="map-pin" size={12} className="text-muted-foreground/60" />
              <Text className="text-xs text-muted-foreground/85 flex-1" numberOfLines={1}>
                {estabelecimento.endereco || 'Endereço não especificado'}
              </Text>
            </View>
            
            {/* Botão de Direções ao Mapa */}
            {estabelecimento.latitude && estabelecimento.longitude && (
              <NavegacaoButtons latitude={estabelecimento.latitude} longitude={estabelecimento.longitude}/>
            )}
          </View>

          {/* BOTÃO PARA ACESSAR O CATÁLOGO */}
          <Link
            href={{
              pathname: '/(logged)/(inicio)/Catalogo',
              params: { id: estabelecimento.id,nome:estabelecimento.nome || 'Estabelecimento' }
            }}
            asChild
          >
            <TouchableOpacity className="flex-row items-center justify-center gap-2 bg-primary/10 border border-primary/20 rounded-xl py-2.5 px-4 active:opacity-70">
              <Feather name="shopping-bag" size={16} style={{ color: Color }} />
              <Text style={{ color: Color }} className="text-xs font-bold">
                Ver Catálogo Completo
              </Text>
            </TouchableOpacity>
          </Link>

        </View>
      )}
    </View>
  );
}