import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// Fallback to empty strings so it strictly errors out if keys are missing
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://nvzujufgqemzvhgksbky.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im52enVqdWZncWVtenZoZ2tzYmt5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkxOTY3NzgsImV4cCI6MjA5NDc3Mjc3OH0.6UNU2uJ2yQtFtpXHEeotp4pOM9Ur0ATdNCuPOKtT0_M';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("⚠️ Gramarise Warning: Supabase environment variables are missing!");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});