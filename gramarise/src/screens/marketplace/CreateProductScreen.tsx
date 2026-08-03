import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Image, Platform } from 'react-native';
import { ChevronLeft, Camera, Image as ImageIcon, X } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import { decode } from 'base64-arraybuffer';
import { useMarketplaceStore } from '../../store/useMarketplaceStore';

export default function CreateProductScreen({ navigation }: any) {
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [images, setImages] = useState<string[]>([]);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    location: '',
    whatsapp_number: ''
  });

  const pickImage = async (useCamera = false) => {
    if (useCamera) {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Sorry, we need camera permissions!');
        return;
      }
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Sorry, we need camera roll permissions!');
        return;
      }
    }

    let result = useCamera 
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.7,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsMultipleSelection: true,
          quality: 0.7,
        });

    if (!result.canceled) {
      const selectedUris = result.assets.map(a => a.uri);
      setImages([...images, ...selectedUris]);
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const uploadImages = async (userId: string) => {
    const uploadedUrls = [];
    const total = images.length;
    
    for (let i = 0; i < total; i++) {
      const uri = images[i];
      try {
        let fileData: any;
        if (Platform.OS === 'web') {
          const res = await fetch(uri);
          fileData = await res.blob();
        } else {
          // Native iOS & Android: read file as base64 string
          const base64 = await FileSystem.readAsStringAsync(uri, { 
            encoding: 'base64' as any 
          });
          fileData = decode(base64);
        }

        const filePath = `${userId}/${Date.now()}_${i}.jpg`;
        const contentType = 'image/jpeg';
        
        const { data, error } = await supabase.storage
          .from('marketplace-images')
          .upload(filePath, fileData, { contentType, upsert: true });
        
        if (error) {
          console.warn("Storage upload error on Mobile, converting to base64 data URI:", error.message);
          const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' as any });
          uploadedUrls.push(`data:image/jpeg;base64,${base64}`);
        } else {
          const { data: { publicUrl } } = supabase.storage
            .from('marketplace-images')
            .getPublicUrl(filePath);
          uploadedUrls.push(publicUrl);
        }
        setUploadProgress(Math.round(((i + 1) / total) * 100));
      } catch (err: any) {
        console.error("Mobile Image upload error:", err.message);
        try {
          if (Platform.OS !== 'web') {
            const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' as any });
            uploadedUrls.push(`data:image/jpeg;base64,${base64}`);
          }
        } catch (readErr: any) {
          console.error("Image read fallback failed:", readErr.message);
        }
      }
    }
    return uploadedUrls;
  };

  const validateMobile = (mobile: string) => {
    const mobileRegex = /^[6-9]\d{9}$/;
    return mobileRegex.test(mobile.trim());
  };

  const handleSubmit = async () => {
    if (!formData.whatsapp_number.trim() || !validateMobile(formData.whatsapp_number)) {
      Alert.alert('Validation Error', 'Mobile number invalid');
      return;
    }

    if (!formData.title.trim() || !formData.price.trim() || !formData.location.trim()) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      Alert.alert('Error', 'You must be logged in to post a product');
      setLoading(false);
      return;
    }

    let imageUrls: string[] = [];
    if (images.length > 0) {
      imageUrls = await uploadImages(user.id);
    }

    const priceVal = parseFloat(formData.price) || 0;

    const { error } = await supabase.from('marketplace_products').insert({
      title: formData.title.trim(),
      description: formData.description.trim(),
      category: formData.category.trim() || 'general',
      price: priceVal,
      rental_price: priceVal, // populate rental_price as well for marketplace queries
      location: formData.location.trim(),
      whatsapp_number: formData.whatsapp_number.trim(),
      images: imageUrls, // Array of image URLs matching images text[] column
      seller_id: user.id,
      verified: false
    });

    setLoading(false);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      await useMarketplaceStore.getState().fetchListings();
      Alert.alert('Success', 'Product listed successfully!');
      navigation.goBack();
    }
  };

  return (
    <View className="flex-1 bg-light">
      <View className="pt-14 pb-4 px-6 bg-white shadow-sm flex-row items-center">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 -ml-2">
          <ChevronLeft color="#1f2937" size={24} />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-dark ml-2">Sell / Rent Product</Text>
      </View>

      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-white p-6 rounded-3xl shadow-sm mb-10 border border-gray-100">
          
          {/* Image Picker */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-3">Product Images</Text>
            
            {images.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3 flex-row">
                {images.map((uri, index) => (
                  <View key={index} className="mr-3 relative">
                    <Image source={{ uri }} className="w-24 h-24 rounded-xl" />
                    <TouchableOpacity 
                      className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1 border-2 border-white"
                      onPress={() => removeImage(index)}
                    >
                      <X color="white" size={14} />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            )}

            <View className="flex-row space-x-3">
              <TouchableOpacity 
                onPress={() => pickImage(true)}
                className="flex-1 border-2 border-dashed border-gray-300 rounded-xl py-4 items-center justify-center bg-gray-50 mr-2"
              >
                <Camera color="#6b7280" size={24} />
                <Text className="text-gray-500 font-medium mt-1">Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => pickImage(false)}
                className="flex-1 border-2 border-dashed border-gray-300 rounded-xl py-4 items-center justify-center bg-gray-50"
              >
                <ImageIcon color="#6b7280" size={24} />
                <Text className="text-gray-500 font-medium mt-1">Gallery</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Product Title *</Text>
            <TextInput
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base text-dark"
              placeholder="e.g. Mahindra Tractor for Rent"
              value={formData.title}
              onChangeText={(t) => setFormData({...formData, title: t})}
            />
          </View>

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Description</Text>
            <TextInput
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base text-dark"
              placeholder="Describe the product..."
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={formData.description}
              onChangeText={(t) => setFormData({...formData, description: t})}
            />
          </View>

          <View className="flex-row space-x-4 mb-4">
            <View className="flex-1 mr-2">
              <Text className="text-sm font-medium text-gray-700 mb-2">Price (₹) *</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base text-dark"
                placeholder="e.g. 1500"
                keyboardType="numeric"
                value={formData.price}
                onChangeText={(t) => setFormData({...formData, price: t})}
              />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-medium text-gray-700 mb-2">Category</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base text-dark"
                placeholder="e.g. Equipment"
                value={formData.category}
                onChangeText={(t) => setFormData({...formData, category: t})}
              />
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Location *</Text>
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
            {loading ? (
              <View className="flex-row items-center">
                <ActivityIndicator color="white" />
                <Text className="text-white font-bold ml-3">Posting...</Text>
              </View>
            ) : (
              <Text className="text-white font-bold text-lg">Post Product</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}