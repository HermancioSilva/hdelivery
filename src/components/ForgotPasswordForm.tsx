import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CustomButton } from '@/components/ui/custom-button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cardBgStyle } from '@/constants/func';
import { useGlobalAlert } from '@/providers/AlertProvider';
import { supabase } from '@/utils/supabase';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { TextInput, View } from 'react-native';
import WebLinkButton from './fucoesFaceis/WebLinkButton';

export function ForgotPasswordForm() {
  const router = useRouter();
  const { showAlert } = useGlobalAlert();
  const [loading, setLoading] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [showOtpDialog, setShowOtpDialog] = useState(false);

  // Estados dos Campos
  const [email, setEmail] = useState('');
  const [codigoOtp, setCodigoOtp] = useState('');

  // Ref para o Input de Email
  const emailInputRef = useRef<TextInput>(null);

  // Passo 1: Enviar o E-mail OTP de recuperação
  const handleSendOtp = async () => {
    if (loading) return;

    if (!email.trim() || !email.includes('@')) {
      showAlert({ title: 'Erro', message: 'Por favor, introduz um endereço de e-mail válido.' });
      return;
    }

    setLoading(true);

    // Envia o código OTP de autenticação via E-mail
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
    });

    if (error) {
      showAlert({ title: 'Erro no Envio', message: error.message });
      setLoading(false);
    } else {
      setLoading(false);
      setShowOtpDialog(true); // Abre o modal para digitar o código recebido
    }
  };

  // Passo 2: Validar o Token de E-mail e Autenticar o Utilizador
  const handleVerifyOtp = async () => {
    if (verifyingOtp || !codigoOtp) return;

    setVerifyingOtp(true);

    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: codigoOtp,
      type: 'email', // Validação do token de e-mail para login imediato
    });

    if (error) {
      showAlert({ title: 'Código Inválido', message: 'O código introduzido está incorreto ou expirou.' });
      setVerifyingOtp(false);
    } else {
      setVerifyingOtp(false);
      setShowOtpDialog(false);
      router.replace('/(logged)');
    }
  };

  return (
    <View className="gap-6">
      <Card
        style={cardBgStyle}
        className="border-border/0 sm:border-border shadow-none sm:shadow-sm sm:shadow-black/5 bg-background/10 sm:bg-background/50">
        <CardHeader>
          <CardTitle className="text-center text-xl sm:text-left">Recuperar Palavra-passe</CardTitle>
          <CardDescription className="text-center sm:text-left">
            Introduz o teu e-mail associado à conta para receberes um código único de acesso.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="gap-6">
          <View className="gap-4">
            
            {/* Campo: E-mail */}
            <View className="gap-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input
                ref={emailInputRef}
                id="email"
                placeholder="exemplo@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                returnKeyType="send"
                onSubmitEditing={handleSendOtp}
                editable={!loading}
                className="text-black dark:text-white pr-16"
              />
            </View>

            {/* Botão de Envio de E-mail */}
            <CustomButton
              title="Recuperar Acesso"
              onPress={handleSendOtp}
              loading={loading}
              className="mt-2"
            />
          </View>
        </CardContent>
      </Card>

      {/* Dialog Nativo de Validação do Código OTP recebido */}
      <Dialog open={showOtpDialog} onOpenChange={setShowOtpDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Validar Código de E-mail</DialogTitle>
          </DialogHeader>
          
          <View className="py-4 gap-2">
            <Label nativeID="otp-forgot-label">Código de Verificação</Label>
            <Input
              aria-labelledby="otp-forgot-label"
              placeholder="000000"
              keyboardType="numeric"
              maxLength={6}
              value={codigoOtp}
              onChangeText={setCodigoOtp}
              onSubmitEditing={handleVerifyOtp}
              editable={!verifyingOtp}
              className="text-center text-lg font-bold letter-spacing-widest"
            />
          </View>

          <DialogFooter>
            <CustomButton
              title="Confirmar e Entrar"
              onPress={handleVerifyOtp}
              loading={verifyingOtp}
              className="w-full"
            />
          </DialogFooter>
          <WebLinkButton textOnly isDefault buttonText='Não recebeu o email?' />

        </DialogContent>
      </Dialog>
    </View>
  );
}