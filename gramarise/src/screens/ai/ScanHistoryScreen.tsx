import React, { useEffect } from 'react';
import { View, Text, SafeAreaView, FlatList, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useCropScanStore } from '../../store/useCropScanStore';
import { ChevronLeft } from 'lucide-react-native';
import { formatDistanceToNow } from 'date-fns';

export default function ScanHistoryScreen({ navigation }: any) {
  const { scanHistory, loading, fetchScanHistory } = useCropScanStore();

  useEffect(() => {
    fetchScanHistory();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-light">
      <View className="pt-12 pb-4 px-6 bg-white shadow-sm flex-row items-center z-10 border-b border-gray-100">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 -ml-2">
          <ChevronLeft color="#1f2937" size={24} />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-dark ml-2">Scan History</Text>
      </View>

      <View className="flex-1 px-4 pt-4">
        {loading && scanHistory.length === 0 ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#16a34a" />
          </View>
        ) : (
          <FlatList
            data={scanHistory}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View className="bg-white rounded-3xl p-4 mb-4 flex-row items-center border border-gray-100 shadow-sm">
                {item.image_url ? (
                  <Image source={{ uri: item.image_url }} className="w-20 h-20 rounded-2xl mr-4" />
                ) : (
                  <View className="w-20 h-20 bg-gray-100 rounded-2xl mr-4" />
                )}
                <View className="flex-1 pr-2">
                  <View className="flex-row items-center justify-between mb-1">
                    <Text className="text-sm font-bold text-dark" numberOfLines={1}>{item.disease_name}</Text>
                    <Text className="text-xs text-gray-400 ml-2">{formatDistanceToNow(new Date(item.created_at))} ago</Text>
                  </View>
                  <Text className="text-xs text-gray-500 mb-2" numberOfLines={2}>{item.organic_remedy}</Text>
                  <View className="bg-green-50 self-start px-2 py-0.5 rounded-md">
                     <Text className="text-green-700 font-bold text-2xs">{item.confidence}% Match</Text>
                  </View>
                </View>
              </View>
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 50 }}
            ListEmptyComponent={
              <View className="items-center justify-center mt-20">
                <Text className="text-gray-500 text-lg">No past scans found.</Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}
