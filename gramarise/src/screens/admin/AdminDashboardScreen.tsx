import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, Alert, TextInput } from 'react-native';
import { ChevronLeft, ShieldCheck, Users, Trash2, Megaphone, BarChart } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';

export default function AdminDashboardScreen({ navigation }: any) {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [reportedPosts, setReportedPosts] = useState<any[]>([]);
  const [userCount, setUserCount] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const [broadcasting, setBroadcasting] = useState(false);

  useEffect(() => {
    checkAdminRole();
  }, []);

  const checkAdminRole = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      // Fetch user profile and check role
      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (data && data.role === 'admin') {
        setIsAdmin(true);
        // Load stats and reported posts
        fetchAdminStats();
      } else {
        setIsAdmin(false);
      }
    } catch (err) {
      setIsAdmin(false);
    }
    setLoading(false);
  };

  const fetchAdminStats = async () => {
    // 1. Get total users count
    const { count } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });
    
    setUserCount(count || 0);

    // 2. Get reported posts
    const { data: reports } = await supabase
      .from('community_posts')
      .select('*, profiles(full_name)')
      .gt('reports_count', 0)
      .order('reports_count', { ascending: false });

    setReportedPosts(reports || []);
  };

  const handleDeletePost = async (postId: string) => {
    Alert.alert(
      'Confirm Deletion',
      'Are you sure you want to moderate and delete this post?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: async () => {
            const { error } = await supabase.from('community_posts').delete().eq('id', postId);
            if (!error) {
              setReportedPosts(reportedPosts.filter(p => p.id !== postId));
              Alert.alert('Success', 'Post moderated and deleted.');
            }
          }}
      ]
    );
  };

  const handleBroadcast = async () => {
    if (!announcement.trim()) return;
    setBroadcasting(true);

    const { data: { user } } = await supabase.auth.getUser();
    
    // Broadcast an announcement as a community post under 'Government Updates'
    const { error } = await supabase.from('community_posts').insert({
      content: `📢 [BROADCAST]: ${announcement}`,
      category: 'Government Updates',
      author_id: user?.id,
    });

    setBroadcasting(false);
    if (!error) {
      setAnnouncement('');
      Alert.alert('Success', 'Announcement broadcasted to community feed!');
    } else {
      Alert.alert('Error', error.message);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-light justify-center items-center">
        <ActivityIndicator size="large" color="#16a34a" />
      </SafeAreaView>
    );
  }

  if (isAdmin === false) {
    return (
      <SafeAreaView className="flex-1 bg-light justify-center items-center px-6">
        <Text className="text-red-500 font-bold text-2xl mb-2 text-center">Restricted Access</Text>
        <Text className="text-gray-500 text-center mb-6">You do not have administrative permissions to view this screen.</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} className="bg-primary px-6 py-3 rounded-full">
          <Text className="text-white font-bold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-light">
      <View className="pt-12 pb-4 px-6 bg-white shadow-sm flex-row items-center z-10 border-b border-gray-100">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 -ml-2">
          <ChevronLeft color="#1f2937" size={24} />
        </TouchableOpacity>
        <ShieldCheck color="#16a34a" size={24} className="ml-2" />
        <Text className="text-xl font-bold text-dark ml-2">Admin Panel</Text>
      </View>

      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Quick Analytics */}
        <View className="bg-white p-5 rounded-3xl mb-6 shadow-sm border border-gray-100 flex-row justify-between items-center">
          <View className="flex-row items-center">
            <View className="w-12 h-12 bg-green-100 rounded-full items-center justify-center mr-3">
              <Users color="#16a34a" size={24} />
            </View>
            <View>
              <Text className="text-xs text-gray-400 font-bold uppercase">Total Users</Text>
              <Text className="text-2xl font-bold text-dark">{userCount}</Text>
            </View>
          </View>
          <BarChart color="#9ca3af" size={24} />
        </View>

        {/* Broadcast Form */}
        <Text className="text-lg font-bold text-dark mb-3">Broadcast Announcement</Text>
        <View className="bg-white p-5 rounded-3xl mb-6 shadow-sm border border-gray-100">
          <TextInput
            className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base text-dark mb-3 min-h-[80px]"
            placeholder="Type community announcement..."
            multiline
            textAlignVertical="top"
            value={announcement}
            onChangeText={setAnnouncement}
          />
          <TouchableOpacity 
            onPress={handleBroadcast}
            disabled={broadcasting || !announcement.trim()}
            className="bg-primary py-3 rounded-xl flex-row justify-center items-center"
          >
            {broadcasting ? <ActivityIndicator color="white" /> : (
              <>
                <Megaphone color="white" size={18} />
                <Text className="text-white font-bold ml-2">Broadcast Now</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Reported Content Moderation */}
        <Text className="text-lg font-bold text-dark mb-3">Reported Community Posts</Text>
        {reportedPosts.length === 0 ? (
          <View className="bg-white p-6 rounded-3xl border border-gray-100 items-center justify-center mb-10">
            <Text className="text-gray-500">No reports at this time. All clear!</Text>
          </View>
        ) : (
          reportedPosts.map((post) => (
            <View key={post.id} className="bg-white p-5 rounded-3xl mb-4 border border-red-100 shadow-sm">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="font-bold text-dark">{post.profiles?.full_name || 'Anonymous'}</Text>
                <View className="bg-red-50 px-2 py-1 rounded-md">
                  <Text className="text-red-600 font-bold text-xs">{post.reports_count} Reports</Text>
                </View>
              </View>
              <Text className="text-gray-600 mb-4">{post.content}</Text>
              <TouchableOpacity 
                onPress={() => handleDeletePost(post.id)}
                className="bg-red-50 py-2.5 rounded-xl flex-row justify-center items-center border border-red-100"
              >
                <Trash2 color="#ef4444" size={16} />
                <Text className="text-red-600 font-bold ml-2">Remove Post</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
        <View className="pb-10"></View>
      </ScrollView>
    </SafeAreaView>
  );
}
