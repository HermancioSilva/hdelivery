import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmpresaDados } from '@/constants/interfaces';
import { supabase } from '@/utils/supabase';
import Feather from '@expo/vector-icons/Feather';
import PhoneInput, { PhoneInputRefType } from '@linhnguyen96114/react-native-phone-input';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, View } from 'react-native';

export function DialogRedesSociais({ empresa }: { empresa: EmpresaDados }) {
  // --- ESTADOS DOS CAMPOS ---
  const [whatsapp, setWhatsapp] = useState('');
  const [whatsappFormatado, setWhatsappFormatado] = useState('');
  const [facebook, setFacebook] = useState('');
  const [instagram, setInstagram] = useState('');
  const [tiktok, setTiktok] = useState('');
  const [website, setWebsite] = useState('');

  const [loading, setLoading] = useState(false);
  const [loadingDados, setLoadingDados] = useState(false);
  const [open, setOpen] = useState(false);

  // Ref para o PhoneInput do WhatsApp
  const phoneInputRef = useRef<PhoneInputRefType>(null);

  // --- BUSCAR DADOS EXISTENTES NA TABELA CONTACTOSEMPRESA ---
  useEffect(() => {
    async function carregarContactos() {
      if (!empresa?.id || !open) return;

      try {
        setLoadingDados(true);
        const { data, error } = await supabase
          .from('contactosempresa')
          .select('whatsapp, facebook, instagram, tiktok, website')
          .eq('empresa', empresa.id)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          setWhatsapp(data.whatsapp || '');
          setWhatsappFormatado(data.whatsapp || '');
          setFacebook(data.facebook || '');
          setInstagram(data.instagram || '');
          setTiktok(data.tiktok || '');
          setWebsite(data.website || '');
        }
      } catch (error: any) {
        console.error('Erro ao buscar contactos da empresa:', error);
      } finally {
        setLoadingDados(false);
      }
    }

    carregarContactos();
  }, [empresa?.id, open]);

  // --- SALVAR OU ATUALIZAR (UPSERT) ---
  const handleSalvarRedes = async () => {
    if (!empresa?.id) {
      Alert.alert('Erro', 'Identificador da empresa em falta.');
      return;
    }

    // Validação opcional do número se algo for digitado
    if (whatsapp.trim()) {
      const isValid = phoneInputRef.current?.isValidNumber(whatsapp);
      if (!isValid) {
        Alert.alert('Erro', 'O número de WhatsApp inserido é inválido.');
        return;
      }
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('contactosempresa')
        .upsert({
          empresa: empresa.id,
          whatsapp: whatsapp.trim() ? whatsappFormatado : '',
          facebook: facebook.trim(),
          instagram: instagram.trim(),
          tiktok: tiktok.trim(),
          site: website.trim(),
        }, { onConflict: 'empresa' });

      if (error) throw error;

      Alert.alert('Sucesso', 'Canais de atendimento digital guardados!');
      setOpen(false);
    } catch (error: any) {
      console.error('Erro ao vincular redes sociais:', error);
      Alert.alert('Erro', error.message || 'Não foi possível salvar os contactos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex-row gap-2">
          <Feather name="globe" size={14} className="text-foreground" />
          <Label className="cursor-pointer">Redes Sociais</Label>
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Redes Sociais e Links</DialogTitle>
          <DialogDescription>
            Insira os links e canais de atendimento digital.
          </DialogDescription>
        </DialogHeader>

        {loadingDados ? (
          <View className="py-10 items-center justify-center">
            <ActivityIndicator color="#0056ff" size="large" />
          </View>
        ) : (
          <ScrollView className="max-h-[400px] pr-2" showsVerticalScrollIndicator={false}>
            <View className="gap-4 py-4">
              
              {/* WhatsApp utilizando PhoneInput nativo */}
              <View className="gap-1.5">
                <Label nativeID="whatsapp">WhatsApp</Label>
                <PhoneInput
                  ref={phoneInputRef}
                  defaultValue={whatsapp}
                  defaultCode="AO"
                  layout="first"
                  onChangeText={setWhatsapp}
                  onChangeFormattedText={setWhatsappFormatado}
                  withDarkTheme
                  withShadow={false}
                  placeholder="9XX XXX XXX"
                  containerStyle={{ 
                    backgroundColor: 'rgba(250, 250, 250, .1)', 
                    borderWidth: 1, 
                    borderColor: 'rgba(226, 232, 240, 0.2)', 
                    borderRadius: 8, 
                    height: 40,
                    width: '100%'
                  }}
                  textInputStyle={{ color: '#fff', fontSize: 14, paddingVertical: 0 }}
                  codeTextStyle={{ color: '#fff', fontSize: 14, paddingVertical: 0 }}
                  flagButtonStyle={{ width: 50, marginLeft: 5 }}
                  countryPickerProps={{
                    withEmoji: true,
                    withAlphaFilter: true,
                    withCallingCode: true,
                  }}
                />
              </View>
              
              {/* Facebook */}
              <View className="gap-2">
                <Label nativeID="facebook">Facebook</Label>
                <Input 
                  aria-labelledby="facebook" 
                  placeholder="Link da página ou perfil" 
                  value={facebook}
                  onChangeText={setFacebook}
                  editable={!loading}
                  autoCapitalize="none"
                />
              </View>
              
              {/* Instagram */}
              <View className="gap-2">
                <Label nativeID="instagram">Instagram</Label>
                <Input 
                  aria-labelledby="instagram" 
                  placeholder="@usuario" 
                  value={instagram}
                  onChangeText={setInstagram}
                  editable={!loading}
                  autoCapitalize="none"
                />
              </View>
              
              {/* TikTok */}
              <View className="gap-2">
                <Label nativeID="tiktok">TikTok</Label>
                <Input 
                  aria-labelledby="tiktok" 
                  placeholder="@usuario" 
                  value={tiktok}
                  onChangeText={setTiktok}
                  editable={!loading}
                  autoCapitalize="none"
                />
              </View>
              
              {/* Website Commercial */}
              <View className="gap-2">
                <Label nativeID="site">Website Comercial</Label>
                <Input 
                  aria-labelledby="site" 
                  placeholder="https://exemplo.com" 
                  keyboardType="url" 
                  value={website}
                  onChangeText={setWebsite}
                  editable={!loading}
                  autoCapitalize="none"
                />
              </View>
              
            </View>
          </ScrollView>
        )}

        <DialogFooter className="mt-4">
          <Button 
            className="w-full flex-row items-center justify-center" 
            onPress={handleSalvarRedes}
            disabled={loading || loadingDados}
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Label className="text-primary-foreground cursor-pointer">Vincular Redes</Label>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}