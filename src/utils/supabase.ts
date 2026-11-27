import { createClient } from '@supabase/supabase-js';
import 'expo-sqlite/localStorage/install';
import 'react-native-url-polyfill/auto';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL as string
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY as string

export const supabase = createClient(supabaseUrl.trim(), supabasePublishableKey.trim(), {
  auth: {
    storage: localStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})

// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { createClient } from '@supabase/supabase-js';
// // import 'expo-sqlite/localStorage/install';
// import { Platform } from 'react-native';
// import 'react-native-url-polyfill/auto';

// const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
// const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY as string;

// // Escolhe o storage automaticamente: localStorage para Web, AsyncStorage para Mobile
// const customStorage = Platform.OS === 'web' ? localStorage : AsyncStorage;

// export const supabase = createClient(supabaseUrl.trim(), supabasePublishableKey.trim(), {
//   auth: {
//     storage: localStorage,
//     autoRefreshToken: true,
//     persistSession: true,
//     detectSessionInUrl: false,
//   },
// });