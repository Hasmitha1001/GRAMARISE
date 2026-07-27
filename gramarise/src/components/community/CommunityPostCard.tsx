import React from 'react';
import { View, Text, TouchableOpacity, Image, Alert } from 'react-native';
import { Heart, MessageSquare, Share2, Bookmark, Flag, Trash2 } from 'lucide-react-native';
import { Post, useCommunityStore } from '../../store/useCommunityStore';
import { formatDistanceToNow } from 'date-fns';

export default function CommunityPostCard({ 
  post, 
  onPress, 
  onComment, 
  currentUserId 
}: { 
  post: Post; 
  onPress?: () => void; 
  onComment?: () => void; 
  currentUserId?: string | null; 
}) {
  const { likePost, deletePost } = useCommunityStore();
  const timeAgo = formatDistanceToNow(new Date(post.created_at), { addSuffix: true });

  const getCategoryColor = (category: string) => {
    switch(category?.toLowerCase()) {
      case 'alerts': return 'bg-red-100 text-red-700';
      case 'questions': return 'bg-blue-100 text-blue-700';
      case 'government updates': return 'bg-purple-100 text-purple-700';
      default: return 'bg-green-100 text-green-700';
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this community post?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            await deletePost(post.id);
          } 
        }
      ]
    );
  };

  const isAuthor = currentUserId && post.author_id === currentUserId;

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress} className="bg-white rounded-3xl p-5 mb-4 shadow-sm border border-gray-100">
      {/* Header Profile */}
      <View className="flex-row justify-between items-center mb-4">
        <View className="flex-row items-center flex-1">
          <View className="w-12 h-12 bg-orange-100 rounded-full items-center justify-center mr-3">
             <Text className="text-xl font-bold text-orange-700">{post.profiles?.full_name?.charAt(0) || 'U'}</Text>
          </View>
          <View>
            <Text className="font-bold text-lg text-dark">{post.profiles?.full_name || 'Farmer'}</Text>
            <Text className="text-xs text-gray-500">{post.profiles?.village || 'Unknown Village'} • {timeAgo}</Text>
          </View>
        </View>
        {isAuthor && (
          <TouchableOpacity onPress={handleDelete} className="p-2 bg-red-50 rounded-full">
            <Trash2 color="#ef4444" size={18} />
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      <View className={`self-start px-2 py-1 rounded-md mb-2 ${getCategoryColor(post.category).split(' ')[0]}`}>
        <Text className={`text-xs font-bold ${getCategoryColor(post.category).split(' ')[1]}`}>{post.category || 'Discussion'}</Text>
      </View>
      
      <Text className="text-base text-gray-800 mb-4">{post.content}</Text>
      
      {/* Media (Image) */}
      {post.image_url && (
        <Image 
          source={{ uri: post.image_url }} 
          className="w-full h-48 rounded-2xl mb-4"
          resizeMode="cover"
        />
      )}

      {/* Actions */}
      <View className="flex-row justify-between items-center mt-2 border-t border-gray-50 pt-4">
        <View className="flex-row space-x-6">
          <TouchableOpacity 
            onPress={() => likePost(post.id, post.likes_count)}
            className="flex-row items-center space-x-1"
          >
            <Heart color="#4b5563" size={20} />
            <Text className="text-gray-600 font-medium">{post.likes_count || 0}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity onPress={onComment} className="flex-row items-center space-x-1">
            <MessageSquare color="#4b5563" size={20} />
            <Text className="text-gray-600 font-medium">{post.comments?.length || 0}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity className="flex-row items-center space-x-1">
            <Share2 color="#4b5563" size={20} />
          </TouchableOpacity>
        </View>

        <View className="flex-row space-x-4">
          <TouchableOpacity>
            <Bookmark color="#4b5563" size={20} />
          </TouchableOpacity>
          <TouchableOpacity>
            <Flag color="#ef4444" size={20} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}
