import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';

import { useMarketplaceStore } from '../../store/useMarketplaceStore';

export default function CreateJobScreen({ navigation }: any) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    salary: '',
    duration: '',
    location: '',
    whatsapp_number: ''
  });

  const validateMobile = (mobile: string) => {
    const mobileRegex = /^[6-9]\d{9}$/;
    return mobileRegex.test(mobile.trim());
  };

  const handleSubmit = async () => {
    if (!formData.whatsapp_number.trim() || !validateMobile(formData.whatsapp_number)) {
      Alert.alert('Validation Error', 'Mobile number invalid');
      return;
    }

    if (!formData.title.trim() || !formData.salary.trim() || !formData.location.trim()) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      Alert.alert('Error', 'You must be logged in to post a job');
      setLoading(false);
      return;
    }

    const { error } = await supabase.from('marketplace_jobs').insert({
      title: formData.title,
      description: formData.description,
      salary: parseFloat(formData.salary),
      wage: parseFloat(formData.salary), // Fallback support for older schema concept
      duration: formData.duration,
      location: formData.location,
      whatsapp_number: formData.whatsapp_number,
      posted_by: user.id,
      status: 'active'
    });

    setLoading(false);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      // Force fetch listings to update state immediately
      await useMarketplaceStore.getState().fetchListings();
      Alert.alert('Success', 'Job posted successfully!');
      navigation.goBack();
    }
  };

  return (
    <View className="flex-1 bg-light">
      <View className="pt-14 pb-4 px-6 bg-white shadow-sm flex-row items-center">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 -ml-2">
          <ChevronLeft color="#1f2937" size={24} />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-dark ml-2">Post a Job</Text>
      </View>

      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-white p-6 rounded-3xl shadow-sm mb-10 border border-gray-100">
          
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Job Title *</Text>
            <TextInput
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base text-dark"
              placeholder="e.g. Tractor Driver Needed"
              value={formData.title}
              onChangeText={(t) => setFormData({...formData, title: t})}
            />
          </View>

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Description</Text>
            <TextInput
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base text-dark"
              placeholder="Describe the job requirements..."
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={formData.description}
              onChangeText={(t) => setFormData({...formData, description: t})}
            />
          </View>

          <View className="flex-row space-x-4 mb-4">
            <View className="flex-1 mr-2">
              <Text className="text-sm font-medium text-gray-700 mb-2">Salary (₹) *</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base text-dark"
                placeholder="e.g. 500"
                keyboardType="numeric"
                value={formData.salary}
                onChangeText={(t) => setFormData({...formData, salary: t})}
              />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-medium text-gray-700 mb-2">Duration</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base text-dark"
                placeholder="e.g. 3 days"
                value={formData.duration}
                onChangeText={(t) => setFormData({...formData, duration: t})}
              />
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Location (Village / District) *</Text>
            <TextInput
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base text-dark"
              placeholder="Enter location"
              value={formData.location}
              onChangeText={(t) => setFormData({...formData, location: t})}
            />
          </View>

          <View className="mb-8">
            <Text className="text-sm font-medium text-gray-700 mb-2">WhatsApp Number *</Text>
            <TextInput
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base text-dark"
              placeholder="10-digit mobile number"
              keyboardType="phone-pad"
              value={formData.whatsapp_number}
              onChangeText={(t) => setFormData({...formData, whatsapp_number: t})}
            />
          </View>

          <TouchableOpacity
            className="bg-primary py-4 rounded-xl items-center flex-row justify-center shadow-sm"
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="white" /> : <Text className="text-white font-bold text-lg">Post Job</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
