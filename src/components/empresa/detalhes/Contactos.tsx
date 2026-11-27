import SocialButtons from '@/components/inicio/outros/SocialButtons';
import { Text } from '@/components/ui/text';
import { supabase } from '@/utils/supabase';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';

interface ContactosDados {
  whatsapp?: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  site?: string;
}

const Contactos = ({ id }: { id: string }) => {
  const [contactos, setContactos] = useState<ContactosDados | null>(null);
  const [loading, setLoading] = useState(true);

  // --- FAZ A BUSCA DOS CONTACTOS DA EMPRESA ---
  useEffect(() => {
    async function obterContactos() {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('contactosempresa')
          .select('whatsapp, facebook, instagram, tiktok,site')
          .eq('empresa', id)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          setContactos(data);
        }
      } catch (error) {
        console.error('Erro ao carregar os contactos sociais:', error);
      } finally {
        setLoading(false);
      }
    }

    obterContactos();
  }, [id]);

  if (loading) {
    return (
      <View className="py-4 justify-center items-center">
        <ActivityIndicator color="#0056ff" size="small" />
      </View>
    );
  }

  // Se não houver nenhum contacto configurado, não renderiza a barra de redes sociais
  const temContactos = 
    contactos?.whatsapp || 
    contactos?.facebook || 
    contactos?.instagram || 
    contactos?.tiktok || 
    contactos?.site;

  if (!temContactos) return null;

  return (
    <View className="gap-2">
      <Text className="font-bold">Contactos</Text>
      
      <ScrollView 
        horizontal 
        contentContainerStyle={{ gap: 10 }} 
        showsHorizontalScrollIndicator={false}
      >
        {/* Renderização Condicional Inteligente: Mostra apenas se existir valor no Supabase */}
        {!!contactos?.whatsapp && (
          <SocialButtons nom="WhatsApp" valor={contactos.whatsapp} tipo="whatsapp" />
        )}
        
        {!!contactos?.facebook && (
          <SocialButtons nom="Facebook" valor={contactos.facebook} tipo="facebook" />
        )}
        
        {!!contactos?.instagram && (
          <SocialButtons nom="Instagram" valor={contactos.instagram} tipo="instagram" />
        )}
        
        {!!contactos?.tiktok && (
          <SocialButtons nom="TikTok" valor={contactos.tiktok} tipo="tiktok" />
        )}
        
        {!!contactos?.site && (
          <SocialButtons nom="Website" valor={contactos.site} tipo="website" />
        )}
      </ScrollView>
    </View>
  );
};

export default Contactos;