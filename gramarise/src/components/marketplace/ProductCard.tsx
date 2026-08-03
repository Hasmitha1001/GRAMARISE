import React from 'react';
import { View, Text, TouchableOpacity, Linking, Image, Alert } from 'react-native';
import { Phone, MessageCircle, MapPin, BadgeCheck, Bookmark, Tag, Trash2 } from 'lucide-react-native';
import { Product, useMarketplaceStore } from '../../store/useMarketplaceStore';
import { useBookmarksStore } from '../../store/useBookmarksStore';

export default function ProductCard({ 
  product, 
  currentUserId 
}: { 
  product: Product; 
  currentUserId?: string | null; 
}) {
  const { deleteProduct } = useMarketplaceStore();
  const { toggleProductBookmark, isProductBookmarked } = useBookmarksStore();
  const isBookmarked = isProductBookmarked(product.id);
  const handleCall = () => Linking.openURL(`tel:${product.whatsapp_number}`);
  const handleWhatsApp = () => Linking.openURL(`whatsapp://send?phone=${product.whatsapp_number}`);
  
  const handleDelete = () => {
    Alert.alert(
      'Delete Listing',
      'Are you sure you want to delete this product listing?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            await deleteProduct(product.id);
          }
        }
      ]
    );
  };

  const isOwner = currentUserId && product.seller_id === currentUserId;

  return (
    <View className="bg-white rounded-3xl p-4 mb-4 shadow-sm border border-gray-100">
      {/* Product Image */}
      {(() => {
        let imageUri: string | null = null;
        if (product.images && product.images.length > 0) {
          imageUri = Array.isArray(product.images) ? product.images[0] : (product.images as any);
        } else if ((product as any).image_url) {
          imageUri = (product as any).image_url;
        }

        if (imageUri && typeof imageUri === 'string' && (imageUri.trim().startsWith('http') || imageUri.trim().startsWith('data:image'))) {
          return (
            <Image 
              source={{ uri: imageUri.trim() }} 
              style={{ width: '100%', height: 200, borderRadius: 16, marginBottom: 12, backgroundColor: '#f3f4f6' }}
              resizeMode="cover"
            />
          );
        }

        return null;
      })()}

      {/* Header Profile */}
      <View className="flex-row justify-between items-center mb-3">
        <View className="flex-row items-center flex-1">
          <View className="w-8 h-8 bg-blue-100 rounded-full items-center justify-center mr-2">
             <Text className="text-sm font-bold text-blue-700">{product.profiles?.full_name?.charAt(0) || 'S'}</Text>
          </View>
          <Text className="font-medium text-sm text-gray-600">{product.profiles?.full_name || 'Seller'}</Text>
          {product.verified && <BadgeCheck color="#3b82f6" size={14} className="ml-1" />}
        </View>
        <View className="flex-row items-center space-x-2">
          <TouchableOpacity onPress={() => toggleProductBookmark(product)} className="p-1 text-center items-center justify-center">
            <Bookmark color={isBookmarked ? '#16a34a' : '#9ca3af'} fill={isBookmarked ? '#16a34a' : 'none'} size={20} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <Text className="text-xl font-bold text-dark mb-1">{product.title}</Text>
      
      <View className="flex-row items-center mb-3">
        <MapPin color="#6b7280" size={14} />
        <Text className="text-sm text-gray-500 ml-1">{product.location}</Text>
      </View>

      <Text className="text-2xl font-bold text-primary mb-4">
        ₹{product.price || product.rental_price}
        {product.rental_price ? (
          <Text style={{ fontSize: 14, color: '#6b7280', fontWeight: 'normal' }}> / day</Text>
        ) : null}
      </Text>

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
      </View>
    </View>
  );
}
