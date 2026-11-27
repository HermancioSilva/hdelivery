import { Button } from '@/components/ui/button';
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { cardBgStyle } from '@/constants/func';
import { useGlobalAlert } from '@/providers/AlertProvider';
import { supabase } from '@/utils/supabase';
import PhoneInput, { PhoneInputRefType } from '@linhnguyen96114/react-native-phone-input';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { TextInput, View } from 'react-native';
import WebLinkButton from './fucoesFaceis/WebLinkButton';

export function SignUpForm() {
  const router = useRouter();
  const { showAlert } = useGlobalAlert();
  const [loading, setLoading] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [showOtpDialog, setShowOtpDialog] = useState(false);

  // Estados dos Campos
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [numero, setNumero] = useState('');
  const [numeroFormatado, setNumeroFormatado] = useState('');
  const [palavraPasse, setPalavraPasse] = useState('');
  const [confirmarPasse, setConfirmarPasse] = useState('');
  const [codigoOtp, setCodigoOtp] = useState('');

  // Estados de Visibilidade das Palavras-passe
  const [securePasse, setSecurePasse] = useState(true);
  const [secureConfirmar, setSecureConfirmar] = useState(true);

  // Refs para Navegação de Foco dos Inputs
  const emailInputRef = useRef<TextInput>(null);
  const phoneInputRef = useRef<PhoneInputRefType>(null);
  const passwordInputRef = useRef<TextInput>(null);
  const confirmPasswordInputRef = useRef<TextInput>(null);

  const handleSignUp = async () => {
    if (loading) return;

    if (!nome.trim()) {
      showAlert({ title: 'Erro', message: 'Por favor, introduz o teu nome.' });
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      showAlert({ title: 'Erro', message: 'Por favor, introduz um endereço de e-mail válido.' });
      return;
    }

    const checkValid = phoneInputRef.current?.isValidNumber(numero);
    if (!checkValid) {
      showAlert({ title: 'Erro', message: 'Número de telefone inválido.' });
      return;
    }

    if (palavraPasse.length < 6) {
      showAlert({ title: 'Erro', message: 'A palavra-passe deve conter pelo menos 6 caracteres.' });
      return;
    }

    if (palavraPasse !== confirmarPasse) {
      showAlert({ title: 'Erro', message: 'As palavras-passe introduzidas não coincidem.' });
      return;
    }

    setLoading(true);

    try {
      // 1. Verifica no banco se o e-mail já existe de forma segura
      const { data: emailExists, error: rpcError } = await supabase.rpc('check_email_exists', {
        email_to_check: email.trim(),
      });

      if (rpcError) {
        console.error('Erro ao verificar e-mail:', rpcError);
      }

      if (emailExists) {
        showAlert({
          title: 'Atenção',
          message: 'Este endereço de e-mail já está registado. Tenta fazer login ou recuperar a palavra-passe.',
        });
        setLoading(false);
        return;
      }

      const rawFormattedPhone = numeroFormatado.trim();
      const phoneWithoutPlus = rawFormattedPhone.startsWith('+')
        ? rawFormattedPhone.slice(1)
        : rawFormattedPhone;

      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password: palavraPasse,
        options: {
          data: {
            name: nome.trim(),
            phone: phoneWithoutPlus,
          },
        },
      });

      if (error) {
        showAlert({ title: 'Erro no Registo', message: error.message });
        setLoading(false);
      } else {
        setLoading(false);
        setShowOtpDialog(true);
      }
    } catch (err) {
      showAlert({ title: 'Erro', message: 'Ocorreu um erro inesperado.' });
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (verifyingOtp || codigoOtp.trim().length !== 6) {
      return;
    }

    setVerifyingOtp(true);

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: codigoOtp.trim(),
        type: 'signup',
      });

      if (error) {
        showAlert({
          title: 'Erro ao confirmar',
          message: `${error.message}\n\nCódigo: ${error.code ?? 'sem código'}`,
        });
        return;
      }

      const userId = data.user?.id;
      if (!userId) {
        showAlert({ title: 'Erro', message: 'Não foi possível obter o ID do utilizador.' });
        return;
      }

      setShowOtpDialog(false);
      setCodigoOtp('');

      router.replace('/(logged)');
    } finally {
      setVerifyingOtp(false);
    }
  };

  return (
    <View className="gap-6">
      <Card
        style={cardBgStyle}
        className="border-border/0 sm:border-border shadow-none sm:shadow-sm sm:shadow-black/5 bg-background/10 sm:bg-background/50">
        <CardHeader>
          <CardTitle className="text-center text-xl sm:text-left">Criar a tua conta</CardTitle>
          <CardDescription className="text-center sm:text-left">
            Preenche os teus dados abaixo para começar a usar a aplicação.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="gap-6">
          <View className="gap-4">
            
            {/* Campo: Nome Completo */}
            <View className="gap-1.5">
              <Label nativeID="name-label">Nome Completo</Label>
              <Input
                aria-labelledby="name-label"
                placeholder="Ex: Marcelo Rosario"
                value={nome}
                onChangeText={setNome}
                returnKeyType="next"
                onSubmitEditing={() => emailInputRef.current?.focus()}
                editable={!loading}
                className="text-white"
              />
            </View>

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
                returnKeyType="next"
                editable={!loading}
                className="text-white"
              />
            </View>

            {/* Campo: Número de Telefone */}
            <View className="gap-1.5">
              <Label htmlFor="phone">Número de Telefone</Label>
              <PhoneInput
                ref={phoneInputRef}
                defaultValue={numero}
                defaultCode="AO"
                layout="first"
                onChangeText={setNumero}
                onChangeFormattedText={setNumeroFormatado}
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
                textInputStyle={{ color: '#fff', fontSize: 15, paddingVertical: 0 }}
                codeTextStyle={{ color: '#fff', fontSize: 15, paddingVertical: 0 }}
                flagButtonStyle={{ width: 50, marginLeft: 5 }}
                countryPickerProps={{
                  withEmoji: true,
                  withAlphaFilter: true,
                  withCallingCode: true,
                }}
              />
            </View>

            {/* Campo: Palavra-passe */}
            <View className="gap-1.5">
              <Label htmlFor="password">Palavra-passe</Label>
              <View className="relative justify-center">
                <Input
                  ref={passwordInputRef}
                  id="password"
                  placeholder="••••••••"
                  secureTextEntry={securePasse}
                  value={palavraPasse}
                  onChangeText={setPalavraPasse}
                  returnKeyType="next"
                  onSubmitEditing={() => confirmPasswordInputRef.current?.focus()}
                  editable={!loading}
                  className="text-white pr-16"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 h-8 px-2 active:bg-transparent web:hover:bg-transparent"
                  onPress={() => setSecurePasse(!securePasse)}
                  disabled={loading}>
                  <Text className="text-xs font-medium text-muted-foreground">
                    {securePasse ? 'Mostrar' : 'Ocultar'}
                  </Text>
                </Button>
              </View>
            </View>

            {/* Campo: Confirmar Palavra-passe */}
            <View className="gap-1.5">
              <Label htmlFor="confirm-password">Confirmar Palavra-passe</Label>
              <View className="relative justify-center">
                <Input
                  ref={confirmPasswordInputRef}
                  id="confirm-password"
                  placeholder="••••••••"
                  secureTextEntry={secureConfirmar}
                  value={confirmarPasse}
                  onChangeText={setConfirmarPasse}
                  returnKeyType="send"
                  onSubmitEditing={handleSignUp}
                  editable={!loading}
                  className="text-white pr-16"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 h-8 px-2 active:bg-transparent web:hover:bg-transparent"
                  onPress={() => setSecureConfirmar(!secureConfirmar)}
                  disabled={loading}>
                  <Text className="text-xs font-medium text-muted-foreground">
                    {secureConfirmar ? 'Mostrar' : 'Ocultar'}
                  </Text>
                </Button>
              </View>
            </View>

            {/* Botão para Avançar */}
            <CustomButton
              title="Criar Conta"
              onPress={handleSignUp}
              loading={loading}
              className="mt-2"
            />
          </View>
        </CardContent>
      </Card>

      {/* Dialog Nativo de Confirmação do Código OTP */}
      <Dialog open={showOtpDialog} onOpenChange={setShowOtpDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Confirmar E-mail</DialogTitle>
            <DialogDescription>
              Introduz o código de 6 dígitos que enviamos para o e-mail {email}.
              Caso não tenha recebido, verifica a pasta de spam ou solicita um novo código.
            </DialogDescription>
          </DialogHeader>
          
          <View className="py-4 gap-2">
            <Label nativeID="otp-label">Código de Confirmação</Label>
            <Input
              aria-labelledby="otp-label"
              placeholder="000000"
              keyboardType="numeric"
              maxLength={6}
              value={codigoOtp}
              onChangeText={setCodigoOtp}
              onSubmitEditing={handleVerifyOtp}
              editable={!verifyingOtp}
              className="text-center text-lg font-bold letter-spacing-widest text-white"
            />
          </View>

          <DialogFooter>
            <CustomButton
              title="Verificar Código"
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