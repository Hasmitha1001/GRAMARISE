import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { supabase } from '../../lib/supabase';
import { User, Phone, Lock, MapPin, ChevronLeft } from 'lucide-react-native';

export default function SignupScreen({ navigation }: any) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    mobileNumber: '',
    password: '',
    village: '',
    district: '',
    state: '',
    language: '',
    email: '',
  });

  const handleChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const validatePassword = (password: string) => {
    // Password must be at least 8 chars, contain at least 1 uppercase letter and 1 special character
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
    return passwordRegex.test(password);
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };

  const validateMobile = (mobile: string) => {
    // Mobile must start with 6, 7, 8, or 9 and be exactly 10 digits
    const mobileRegex = /^[6-9]\d{9}$/;
    return mobileRegex.test(mobile.trim());
  };

  async function signUp() {
    // Check if mandatory fields are filled
    if (
      !formData.email.trim() || 
      !formData.password || 
      !formData.fullName.trim() || 
      !formData.mobileNumber.trim()
    ) {
      Alert.alert('Validation Error', 'Please fill out all mandatory fields (Email, Full Name, Mobile Number, and Password).');
      return;
    }

    // Email validation
    if (!validateEmail(formData.email)) {
      Alert.alert('Validation Error', 'Enter valid email');
      return;
    }

    // Mobile validation
    if (!validateMobile(formData.mobileNumber)) {
      Alert.alert('Validation Error', 'Enter valid mobile number (10 digits starting with 6,7,8,9)');
      return;
    }

    // Password validation
    if (!validatePassword(formData.password)) {
      Alert.alert('Validation Error', 'Enter valid password (atleast 8 characters with 1 uppercase & 1 special character)');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signUp({
        email: formData.email.trim(),
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName.trim(),
            mobile_number: formData.mobileNumber.trim(),
            village: formData.village.trim(),
            district: formData.district.trim(),
            state: formData.state.trim(),
            preferred_language: formData.language.trim(),
          },
        },
      });

      if (error) {
        Alert.alert('Registration Error', error.message);
      } else {
        Alert.alert('Success', 'Account created! Please check your email to verify.', [
          { text: 'OK', onPress: () => navigation.navigate('Login') }
        ]);
      }
    } catch (err: any) {
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      {/* Header */}
      <View style={{ paddingTop: 56, paddingBottom: 16, paddingHorizontal: 24, backgroundColor: '#ffffff', flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: '#f3f4f6' }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 8, marginLeft: -8 }}>
          <ChevronLeft color="#1f2937" size={24} />
        </TouchableOpacity>
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#1f2937', marginLeft: 8 }}>Create Account</Text>
      </View>

      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ backgroundColor: '#ffffff', padding: 24, borderRadius: 16, borderWidth: 1, borderColor: '#f3f4f6', marginBottom: 32 }}>
          
          {/* Email */}
          <View style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 8 }}>Email Address</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#f9fafb', height: 50 }}>
              <User color="#9ca3af" size={20} />
              <TextInput
                style={{ flex: 1, marginLeft: 12, fontSize: 16, color: '#1f2937' }}
                placeholder="Enter your email"
                placeholderTextColor="#9ca3af"
                value={formData.email}
                onChangeText={(text) => handleChange('email', text)}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>
          </View>

          {/* Full Name */}
          <View style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 8 }}>Full Name</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, paddingHorizontal: 16, backgroundColor: '#f9fafb', height: 50 }}>
              <User color="#9ca3af" size={20} />
              <TextInput
                style={{ flex: 1, marginLeft: 12, fontSize: 16, color: '#1f2937' }}
                placeholder="Enter your full name"
                placeholderTextColor="#9ca3af"
                value={formData.fullName}
                onChangeText={(text) => handleChange('fullName', text)}
              />
            </View>
          </View>

          {/* Mobile Number */}
          <View style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 8 }}>Mobile Number</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, paddingHorizontal: 16, backgroundColor: '#f9fafb', height: 50 }}>
              <Phone color="#9ca3af" size={20} />
              <TextInput
                style={{ flex: 1, marginLeft: 12, fontSize: 16, color: '#1f2937' }}
                placeholder="Enter mobile number"
                placeholderTextColor="#9ca3af"
                value={formData.mobileNumber}
                onChangeText={(text) => handleChange('mobileNumber', text)}
                keyboardType="phone-pad"
                maxLength={10}
              />
            </View>
          </View>

          {/* Village */}
          <View style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 8 }}>Village</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, paddingHorizontal: 16, backgroundColor: '#f9fafb', height: 50 }}>
              <MapPin color="#9ca3af" size={20} />
              <TextInput
                style={{ flex: 1, marginLeft: 12, fontSize: 16, color: '#1f2937' }}
                placeholder="Enter your village"
                placeholderTextColor="#9ca3af"
                value={formData.village}
                onChangeText={(text) => handleChange('village', text)}
              />
            </View>
          </View>

          {/* District & State Row (Fixed Layout Structure) */}
          <View style={{ marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={{ fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 8 }}>District</Text>
              <View style={{ borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, paddingHorizontal: 16, backgroundColor: '#f9fafb', height: 50, justifyContent: 'center' }}>
                <TextInput
                  style={{ fontSize: 16, color: '#1f2937' }}
                  placeholder="District"
                  placeholderTextColor="#9ca3af"
                  value={formData.district}
                  onChangeText={(text) => handleChange('district', text)}
                />
              </View>
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={{ fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 8 }}>State</Text>
              <View style={{ borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, paddingHorizontal: 16, backgroundColor: '#f9fafb', height: 50, justifyContent: 'center' }}>
                <TextInput
                  style={{ fontSize: 16, color: '#1f2937' }}
                  placeholder="State"
                  placeholderTextColor="#9ca3af"
                  value={formData.state}
                  onChangeText={(text) => handleChange('state', text)}
                />
              </View>
            </View>
          </View>

          {/* Password */}
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 8 }}>Password</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, paddingHorizontal: 16, backgroundColor: '#f9fafb', height: 50 }}>
              <Lock color="#9ca3af" size={20} />
              <TextInput
                style={{ flex: 1, marginLeft: 12, fontSize: 16, color: '#1f2937' }}
                placeholder="Create a strong password"
                placeholderTextColor="#9ca3af"
                value={formData.password}
                onChangeText={(text) => handleChange('password', text)}
                secureTextEntry
              />
            </View>
            <Text style={{ fontSize: 12, color: '#6b7280', marginTop: 6 }}>Min 8 chars, 1 uppercase, 1 number, 1 special character.</Text>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={{ backgroundColor: '#059669', paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' }}
            onPress={signUp}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>Create Account</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}