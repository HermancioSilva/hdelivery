import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CustomButton } from '@/components/ui/custom-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { cardBgStyle } from '@/constants/func';
import { useGlobalAlert } from '@/providers/AlertProvider'; // 👈 Importado o hook global
import { supabase } from '@/utils/supabase';
import { Link, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { type TextInput, View } from 'react-native';
import WebLinkButton from './fucoesFaceis/WebLinkButton';

export function SignInForm() {
  const router = useRouter();
  const { showAlert } = useGlobalAlert(); // 👈 Ativado o contexto do alerta
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [palavraPasse, setPalavraPasse] = useState('');
  const [secureText, setSecureText] = useState(true);

  const passwordInputRef = useRef<TextInput>(null);
  const emailInputRef = useRef<TextInput>(null);

  function onEmailSubmitEditing() {
    passwordInputRef.current?.focus();
  }

  const IniciarSessao = async () => {
    if (loading) return;
    setLoading(true);

    if (!email.trim() || !email.includes('@')) {
      showAlert({
        title: 'Erro de Validação',
        message: 'Por favor, introduz um endereço de e-mail válido.',
      });
      setLoading(false);
      return;
    }

    if (!palavraPasse) {
      showAlert({
        title: 'Erro de Validação',
        message: 'Por favor, introduz a tua palavra-passe.',
      });
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: palavraPasse,
    });

    if (error) {
      showAlert({
        title: 'Falha no Acesso',
        message: 'Credenciais incorretas. Verifica o e-mail e a palavra-passe.',
      });
      setLoading(false);
    } else {
      setLoading(false);
      router.replace('/(logged)');
    }
  };

  return (
    <View className="gap-6">
      <Card
        style={cardBgStyle}
        className="border-border/0 sm:border-border shadow-none sm:shadow-sm sm:shadow-black/5 web:bg-blue-500/50 sm:web:bg-primary/50">
        <CardHeader>
          <CardTitle className="text-center text-xl sm:text-left">Iniciar sessão na app</CardTitle>
          <CardDescription className="text-center sm:text-left">
            Bem-vindo de volta! Por favor, introduz os teus dados para continuar
          </CardDescription>
        </CardHeader>

        <CardContent className="gap-6">
          <View className="gap-6">
            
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
                onSubmitEditing={onEmailSubmitEditing}
                editable={!loading}
                className="text-black dark:text-white"
              />
            </View>

            {/* Campo: Palavra-passe */}
            <View className="gap-1.5">
              <View className="flex-row items-center justify-between">
                <Label htmlFor="password">Palavra-passe</Label>
                <Link className="text-sm font-normal text-primary" href={'/(nologged)/RecuperarPassword'}>
                 <Text className="text-sm font-normal text-primary dark:text-primary">Esqueceste-te da palavra-passe?</Text>
                </Link>
              </View>
              <View className="relative justify-center">
                <Input
                  ref={passwordInputRef}
                  id="password"
                  placeholder="••••••••"
                  secureTextEntry={secureText}
                  value={palavraPasse}
                  onChangeText={setPalavraPasse}
                  returnKeyType="send"
                  onSubmitEditing={IniciarSessao}
                  editable={!loading}
                  className="text-black dark:text-white pr-16"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 h-8 px-2 active:bg-transparent web:hover:bg-transparent"
                  onPress={() => setSecureText(!secureText)}
                  disabled={loading}>
                  <Text className="text-xs font-medium text-muted-foreground">
                    {secureText ? 'Mostrar' : 'Ocultar'}
                  </Text>
                </Button>
              </View>
            </View>

            {/* Botão de Submissão */}
            <CustomButton
              title="Continuar"
              onPress={IniciarSessao}
              loading={loading}
              className="mt-2"
            />
            
          </View>
          <View className='justify-center items-center '>
            <WebLinkButton textOnly buttonText='Termos e Politicas' url='exodusscytech.com/ecossistema/hustle' />
          </View>
          
        </CardContent>
      </Card>
    </View>
  );
}