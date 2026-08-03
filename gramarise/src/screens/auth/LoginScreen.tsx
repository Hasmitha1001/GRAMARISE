import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { supabase } from '../../lib/supabase';
import { Mail, Lock, LogIn } from 'lucide-react-native';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const validateEmail = (emailStr: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(emailStr.trim());
  };

  const validatePassword = (passStr: string) => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
    return passwordRegex.test(passStr);
  };

  async function signInWithEmail() {
    if (!email.trim() || !password) {
      Alert.alert('Validation Error', 'Please fill in both email and password.');
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert('Validation Error', 'Enter valid email');
      return;
    }

    if (!validatePassword(password)) {
      Alert.alert('Validation Error', 'Enter valid password (atleast 8 characters with 1 uppercase & 1 special character)');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password,
    });

    if (error) Alert.alert('Error', error.message);
    setLoading(false);
  }

  return (
    <View className="flex-1 justify-center px-6 bg-light">
      <View className="items-center mb-10">
        <Text className="text-4xl font-bold text-primary mb-2">GramaRise</Text>
        <Text className="text-lg text-gray-500">Empowering Indian Rurals</Text>
      </View>

      <View className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <Text className="text-2xl font-bold text-dark mb-6">Welcome back</Text>

        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">Email Address</Text>
          <View className="flex-row items-center border border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
            <Mail color="#9ca3af" size={20} />
            <TextInput
              className="flex-1 ml-3 text-base text-dark"
              placeholder="Enter your email"
              placeholderTextColor="#9ca3af"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>
        </View>

        <View className="mb-6">
          <Text className="text-sm font-medium text-gray-700 mb-2">Password</Text>
          <View className="flex-row items-center border border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
            <Lock color="#9ca3af" size={20} />
            <TextInput
              className="flex-1 ml-3 text-base text-dark"
              placeholder="Enter your password"
              placeholderTextColor="#9ca3af"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>
        </View>

        <TouchableOpacity
          className="bg-primary py-4 rounded-xl items-center flex-row justify-center shadow-sm"
          onPress={signInWithEmail}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Text className="text-white font-bold text-lg mr-2">Login</Text>
              <LogIn color="white" size={20} />
            </>
          )}
        </TouchableOpacity>
      </View>

      <View className="flex-row justify-center mt-8">
        <Text className="text-gray-600 text-base">Don't have an account? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
          <Text className="text-primary font-bold text-base">Sign up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
