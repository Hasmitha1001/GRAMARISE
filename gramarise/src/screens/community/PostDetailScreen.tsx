import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { ChevronLeft, Send } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';
import CommunityPostCard from '../../components/community/CommunityPostCard';
import { formatDistanceToNow } from 'date-fns';

export default function PostDetailScreen({ route, navigation }: any) {
  const { post, focusComment } = route.params;
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [posting, setPosting] = useState(false);
  const commentInputRef = useRef<TextInput>(null);

  useEffect(() => {
    fetchComments();
    const subscription = supabase
      .channel(`public:comments:post_id=eq.${post.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments', filter: `post_id=eq.${post.id}` }, () => {
        fetchComments();
      })
      .subscribe();
      
    if (focusComment) {
      setTimeout(() => commentInputRef.current?.focus(), 500);
    }

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  const fetchComments = async () => {
    const { data } = await supabase
      .from('comments')
      .select('*, profiles(full_name, avatar_url)')
      .eq('post_id', post.id)
      .order('created_at', { ascending: true });
      
    if (data) setComments(data);
    setLoading(false);
  };

  const handlePostComment = async () => {
    if (!newComment.trim()) return;
    
    setPosting(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      await supabase.from('comments').insert({
        post_id: post.id,
        author_id: user.id,
        content: newComment
      });
      setNewComment('');
    }
    setPosting(false);
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
      className="flex-1 bg-light"
    >
      <View className="pt-14 pb-4 px-6 bg-white shadow-sm flex-row items-center z-10 border-b border-gray-100">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 -ml-2">
          <ChevronLeft color="#1f2937" size={24} />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-dark ml-2">Post</Text>
      </View>

      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <CommunityPostCard post={post} />
        
        <View className="px-2 mb-20">
          <Text className="text-lg font-bold text-dark mb-4">Comments</Text>
          
          {loading ? (
            <ActivityIndicator size="small" color="#16a34a" />
          ) : comments.length === 0 ? (
            <Text className="text-gray-500 text-center mt-4">Be the first to comment!</Text>
          ) : (
            comments.map(comment => (
              <View key={comment.id} className="flex-row mb-4">
                <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center mr-3 mt-1">
                  <Text className="text-lg font-bold text-blue-700">{comment.profiles?.full_name?.charAt(0) || 'U'}</Text>
                </View>
                <View className="flex-1 bg-white p-3 rounded-2xl rounded-tl-none border border-gray-100">
                  <View className="flex-row justify-between items-center mb-1">
                    <Text className="font-bold text-dark">{comment.profiles?.full_name}</Text>
                    <Text className="text-xs text-gray-400">{formatDistanceToNow(new Date(comment.created_at))} ago</Text>
                  </View>
                  <Text className="text-gray-700">{comment.content}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Comment Input */}
      <View className="bg-white p-4 pb-8 border-t border-gray-200 flex-row items-center">
        <TextInput
          ref={commentInputRef}
          className="flex-1 bg-gray-100 rounded-full px-5 py-3 text-base mr-3"
          placeholder="Add a comment..."
          value={newComment}
          onChangeText={setNewComment}
        />
        <TouchableOpacity 
          onPress={handlePostComment}
          disabled={posting || !newComment.trim()}
          className={`w-12 h-12 rounded-full items-center justify-center ${newComment.trim() ? 'bg-primary' : 'bg-gray-300'}`}
        >
          {posting ? <ActivityIndicator size="small" color="white" /> : <Send color="white" size={20} className="ml-1" />}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
