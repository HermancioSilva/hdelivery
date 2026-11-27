import { supabase } from '@/utils/supabase';
import * as React from 'react';
import { useEffect } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  View
} from 'react-native';

// import PhoneInput from "react-native-phone-number-input";
import { ForgotPasswordForm } from '@/components/ForgotPasswordForm';
import { ImageBackground } from 'expo-image';

export default function LoginScreen() {


  const [value, setValue] = React.useState('signin');

   useEffect(()=>{
      const test=async ()=>{
        const { data, error } = await supabase.from('lugger').select('*');
        console.log(data, error);
      }
      test();
    },[])

  return (
     <ImageBackground source={require('../../../assets/images/fundo.png')} style={{width: '100vw', height: '100vh', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: -100 }}>     
    <ScrollView
      style={{ flex: 1}}
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="sm:flex-1 items-center justify-center p-4 py-8 sm:py-4 sm:p-6 mt-safe"
      keyboardDismissMode="interactive"
      >
      <KeyboardAvoidingView behavior="padding"  style={{maxHeight: '95%'}} >
      <View  style={{ flex: 1, justifyContent: 'center' , alignContent: 'center', paddingTop: 50, paddingBottom: 50}} 
        className="w-full px-5 max-w-sm justify-center items-center gap-6 sm:gap-8">
        
        <ForgotPasswordForm/>
        
      </View>
      </KeyboardAvoidingView>
      
    </ScrollView>
    </ImageBackground>
  );
}