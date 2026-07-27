import React from 'react';
import { View, Text, TouchableOpacity, Linking, Alert } from 'react-native';
import { Phone, MessageCircle, MapPin, BadgeCheck, Clock, Share2, Bookmark, Trash2 } from 'lucide-react-native';
import { Job, useMarketplaceStore } from '../../store/useMarketplaceStore';
import { useBookmarksStore } from '../../store/useBookmarksStore';

export default function JobCard({ 
  job, 
  currentUserId 
}: { 
  job: Job; 
  currentUserId?: string | null; 
}) {
  const { deleteJob } = useMarketplaceStore();
  const { toggleJobBookmark, isJobBookmarked } = useBookmarksStore();
  const isBookmarked = isJobBookmarked(job.id);
  const handleCall = () => Linking.openURL(`tel:${job.whatsapp_number}`);
  const handleWhatsApp = () => Linking.openURL(`whatsapp://send?phone=${job.whatsapp_number}`);
  
  const handleDelete = () => {
    Alert.alert(
      'Delete Listing',
      'Are you sure you want to delete this job listing?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            await deleteJob(job.id);
          }
        }
      ]
    );
  };

  const isOwner = currentUserId && job.posted_by === currentUserId;

  return (
    <View className="bg-white rounded-3xl p-5 mb-4 shadow-sm border border-gray-100">
      {/* Header Profile */}
      <View className="flex-row justify-between items-start mb-4">
        <View className="flex-row items-center flex-1">
          <View className="w-12 h-12 bg-green-100 rounded-full items-center justify-center mr-3">
             <Text className="text-xl font-bold text-green-700">{job.profiles?.full_name?.charAt(0) || 'F'}</Text>
          </View>
          <View>
            <View className="flex-row items-center">
              <Text className="font-bold text-lg text-dark mr-1">{job.profiles?.full_name || 'Farmer'}</Text>
              {job.verified && <BadgeCheck color="#3b82f6" size={16} />}
            </View>
            <View className="flex-row items-center mt-1">
              <MapPin color="#6b7280" size={12} />
              <Text className="text-xs text-gray-500 ml-1">{job.location}</Text>
            </View>
          </View>
        </View>
        <View className="flex-row items-center space-x-2">
          {isOwner && (
            <TouchableOpacity onPress={handleDelete} className="p-2 bg-red-50 rounded-full mr-2">
              <Trash2 color="#ef4444" size={18} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => toggleJobBookmark(job)} className="p-2">
            <Bookmark color={isBookmarked ? '#16a34a' : '#9ca3af'} fill={isBookmarked ? '#16a34a' : 'none'} size={20} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <Text className="text-xl font-bold text-dark mb-2">{job.title}</Text>
      <Text className="text-gray-600 mb-4" numberOfLines={2}>{job.description}</Text>
      
      <View className="flex-row flex-wrap mb-5">
        <View className="bg-green-50 rounded-lg px-3 py-1.5 flex-row items-center mr-2 mb-2">
           <Text className="text-green-700 font-bold text-sm">₹{job.wage || job.salary} / day</Text>
        </View>
        <View className="bg-blue-50 rounded-lg px-3 py-1.5 flex-row items-center mr-2 mb-2">
           <Clock color="#2563eb" size={14} />
           <Text className="text-blue-700 font-medium text-sm ml-1">{job.duration || 'Flexible'}</Text>
        </View>
      </View>

      {/* Actions */}
      <View className="flex-row space-x-3 mt-2 border-t border-gray-50 pt-4">
        <TouchableOpacity 
          onPress={handleCall}
          className="flex-1 bg-gray-100 py-3 rounded-xl flex-row justify-center items-center"
        >
          <Phone color="#4b5563" size={18} />
          <Text className="ml-2 font-bold text-gray-700">Call</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={handleWhatsApp}
          className="flex-1 bg-green-500 py-3 rounded-xl flex-row justify-center items-center"
        >
          <MessageCircle color="white" size={18} />
          <Text className="ml-2 font-bold text-white">WhatsApp</Text>
        </TouchableOpacity>
        
        <TouchableOpacity className="bg-gray-100 p-3 rounded-xl justify-center items-center">
          <Share2 color="#4b5563" size={18} />
        </TouchableOpacity>
      </View>
    </View>
  );
}
