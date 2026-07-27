import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Image } from 'react-native';
import { Camera, Image as ImageIcon, X } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useCommunityStore } from '../../store/useCommunityStore';

const CATEGORIES = ['Alerts', 'Questions', 'Discussions', 'Government Updates'];

export default function CreatePostScreen({ navigation }: any) {
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Discussions');
  const [mediaUri, setMediaUri] = useState<string | null>(null);
  
  const pickMedia = async (useCamera = false) => {
    if (useCamera) {
      await ImagePicker.requestCameraPermissionsAsync();
    } else {
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    }

    let result = useCamera 
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.All,
          allowsEditing: true,
          quality: 0.7,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.All,
          quality: 0.7,
        });

    if (!result.canceled) {
      setMediaUri(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!content.trim()) {
      Alert.alert('Error', 'Please enter some content for your post.');
      return;
    }

    setLoading(true);
    const success = await useCommunityStore.getState().createPost(content, category, mediaUri);
    setLoading(false);

    if (success) {
      navigation.goBack();
    }
  };

  return (
    <View className="flex-1 bg-light">
      <View className="pt-14 pb-4 px-6 bg-white shadow-sm flex-row justify-between items-center z-10 border-b border-gray-100">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 -ml-2">
            <X color="#1f2937" size={24} />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-dark ml-2">Create Post</Text>
        </View>
        <TouchableOpacity 
          onPress={handleSubmit} 
          disabled={loading || !content.trim()}
          className={`px-4 py-2 rounded-full ${content.trim() ? 'bg-primary' : 'bg-gray-200'}`}
        >
          {loading ? <ActivityIndicator size="small" color="white" /> : <Text className={`font-bold ${content.trim() ? 'text-white' : 'text-gray-400'}`}>Post</Text>}
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Category Selector */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6 flex-row">
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat}
              onPress={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full mr-2 border ${category === cat ? 'bg-green-100 border-primary' : 'bg-white border-gray-200'}`}
            >
              <Text className={category === cat ? 'text-primary font-bold' : 'text-gray-600'}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View className="bg-white p-4 rounded-3xl shadow-sm mb-6 border border-gray-100">
          <TextInput
            className="text-lg text-dark mb-4 min-h-[120px]"
            placeholder="Share an update, ask a question, or alert the village..."
            multiline
            textAlignVertical="top"
            value={content}
            onChangeText={setContent}
            autoFocus
          />

          {mediaUri && (
            <View className="relative mb-4">
              <Image source={{ uri: mediaUri }} className="w-full h-48 rounded-2xl" resizeMode="cover" />
              <TouchableOpacity 
                className="absolute top-2 right-2 bg-black/50 rounded-full p-2"
                onPress={() => setMediaUri(null)}
              >
                <X color="white" size={16} />
              </TouchableOpacity>
            </View>
          )}

          <View className="flex-row items-center border-t border-gray-100 pt-4">
            <TouchableOpacity onPress={() => pickMedia(false)} className="flex-row items-center mr-4">
              <ImageIcon color="#16a34a" size={24} />
              <Text className="ml-2 font-medium text-gray-700">Photo / Video</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => pickMedia(true)} className="flex-row items-center">
              <Camera color="#3b82f6" size={24} />
              <Text className="ml-2 font-medium text-gray-700">Camera</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
