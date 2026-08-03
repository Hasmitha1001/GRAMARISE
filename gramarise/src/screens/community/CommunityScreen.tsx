import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, FlatList, ActivityIndicator, ScrollView } from 'react-native';
import { ChevronLeft, Plus, Flame, ShieldAlert, Users, MessageCircleQuestion } from 'lucide-react-native';
import { useCommunityStore } from '../../store/useCommunityStore';
import CommunityPostCard from '../../components/community/CommunityPostCard';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';

const CATEGORIES = [
  { id: 'all', name: 'All', icon: Flame, color: '#f97316' },
  { id: 'alerts', name: 'Alerts', icon: ShieldAlert, color: '#ef4444' },
  { id: 'questions', name: 'Questions', icon: MessageCircleQuestion, color: '#3b82f6' },
  { id: 'discussions', name: 'Discussions', icon: Users, color: '#10b981' },
];

export default function CommunityScreen({ navigation }: any) {
  const { posts, loading, fetchPosts, subscribeToRealtime, unsubscribeFromRealtime } = useCommunityStore();
  const [activeCategory, setActiveCategory] = useState('all');
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      fetchPosts();
      subscribeToRealtime();
      
      // Fetch authenticated user ID
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) setCurrentUserId(user.id);
      });

      return () => unsubscribeFromRealtime();
    }, [])
  );

  const filteredPosts = activeCategory === 'all' 
    ? posts 
    : posts.filter(p => p.category && p.category.toLowerCase().includes(activeCategory.toLowerCase()));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      <View className="px-6 pt-12 pb-4 bg-white shadow-sm border-b border-gray-100 z-10">
        <View className="flex-row items-center mb-4">
          <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 -ml-2 mr-2">
            <ChevronLeft color="#1f2937" size={24} />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-dark">Village Community</Text>
        </View>
        
        {/* Categories */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setActiveCategory(cat.id)}
                className={`flex-row items-center px-4 py-2 rounded-full mr-3 border ${isActive ? 'border-primary bg-green-50' : 'border-gray-200 bg-white'}`}
              >
                <Icon color={isActive ? '#16a34a' : cat.color} size={16} />
                <Text className={`ml-2 font-bold ${isActive ? 'text-primary' : 'text-gray-600'}`}>{cat.name}</Text>
              </TouchableOpacity>
            )
          })}
        </ScrollView>
      </View>

      {/* Feed */}
      <View style={{ flex: 1 }} className="px-4 pt-4">
        {loading && posts.length === 0 ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#16a34a" />
          </View>
        ) : (
          <FlatList
            data={filteredPosts}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <CommunityPostCard 
                post={item} 
                currentUserId={currentUserId}
                onPress={() => navigation.navigate('PostDetail', { post: item })}
                onComment={() => navigation.navigate('PostDetail', { post: item, focusComment: true })}
              />
            )}
            showsVerticalScrollIndicator={true}
            contentContainerStyle={{ paddingBottom: 120, paddingTop: 4 }}
            ListEmptyComponent={
              <View className="items-center justify-center mt-20">
                <Text className="text-gray-500 text-lg">No posts in this category yet.</Text>
              </View>
            }
          />
        )}
      </View>

      {/* FAB */}
      <TouchableOpacity
        onPress={() => navigation.navigate('CreatePost')}
        className="absolute bottom-6 right-6 w-16 h-16 bg-primary rounded-full items-center justify-center shadow-lg z-50 flex-row"
      >
        <Plus color="white" size={28} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}
