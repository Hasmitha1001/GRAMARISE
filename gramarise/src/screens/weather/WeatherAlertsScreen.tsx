import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, Switch, ScrollView } from 'react-native';
import { ChevronLeft, Save } from 'lucide-react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../../lib/supabase';

export default function WeatherAlertsScreen({ navigation }: any) {
  const [heavyRain, setHeavyRain] = useState(true);
  const [heatWaves, setHeatWaves] = useState(true);
  const [strongWinds, setStrongWinds] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const saved = await AsyncStorage.getItem('weather_alerts');
    if (saved) {
      const parsed = JSON.parse(saved);
      setHeavyRain(parsed.heavyRain);
      setHeatWaves(parsed.heatWaves);
      setStrongWinds(parsed.strongWinds);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    
    // Request permission if enabling
    if (heavyRain || heatWaves || strongWinds) {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        alert('You need to enable notifications in settings');
        setSaving(false);
        return;
      }
    }

    const settings = { heavyRain, heatWaves, strongWinds };
    await AsyncStorage.setItem('weather_alerts', JSON.stringify(settings));

    // For a real FCM setup, we would update the user's push token and preferences in Supabase
    // const token = (await Notifications.getExpoPushTokenAsync()).data;
    // await supabase.from('profiles').update({ push_token: token, weather_alerts: settings }).eq('id', user.id);

    setSaving(false);
    navigation.goBack();
  };

  return (
    <SafeAreaView className="flex-1 bg-light">
      <View className="pt-12 pb-4 px-6 bg-white shadow-sm flex-row justify-between items-center z-10 border-b border-gray-100">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 -ml-2">
            <ChevronLeft color="#1f2937" size={24} />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-dark ml-2">Weather Alerts</Text>
        </View>
        <TouchableOpacity onPress={handleSave} className="flex-row items-center bg-primary px-4 py-2 rounded-full">
          <Save color="white" size={16} />
          <Text className="text-white font-bold ml-2">{saving ? 'Saving...' : 'Save'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 }}
      >
        <Text className="text-gray-500 mb-6 font-medium text-base">Select the weather conditions you want to be notified about instantly.</Text>

        <View className="bg-white p-5 rounded-3xl mb-4 shadow-sm border border-gray-100 flex-row justify-between items-center">
          <View className="flex-1 pr-4">
            <Text className="font-bold text-lg text-dark mb-1">Heavy Rain Alerts</Text>
            <Text className="text-gray-500 text-sm">Get notified 1 hour before heavy precipitation begins.</Text>
          </View>
          <Switch 
            value={heavyRain} 
            onValueChange={setHeavyRain}
            trackColor={{ false: "#e5e7eb", true: "#bbf7d0" }}
            thumbColor={heavyRain ? "#16a34a" : "#f3f4f6"}
          />
        </View>

        <View className="bg-white p-5 rounded-3xl mb-4 shadow-sm border border-gray-100 flex-row justify-between items-center">
          <View className="flex-1 pr-4">
            <Text className="font-bold text-lg text-dark mb-1">Heat Wave Warnings</Text>
            <Text className="text-gray-500 text-sm">Alerts for extreme temperatures affecting crops.</Text>
          </View>
          <Switch 
            value={heatWaves} 
            onValueChange={setHeatWaves}
            trackColor={{ false: "#e5e7eb", true: "#bbf7d0" }}
            thumbColor={heatWaves ? "#16a34a" : "#f3f4f6"}
          />
        </View>

        <View className="bg-white p-5 rounded-3xl mb-4 shadow-sm border border-gray-100 flex-row justify-between items-center">
          <View className="flex-1 pr-4">
            <Text className="font-bold text-lg text-dark mb-1">Strong Winds</Text>
            <Text className="text-gray-500 text-sm">Notifications for high wind speeds &gt; 30km/h.</Text>
          </View>
          <Switch 
            value={strongWinds} 
            onValueChange={setStrongWinds}
            trackColor={{ false: "#e5e7eb", true: "#bbf7d0" }}
            thumbColor={strongWinds ? "#16a34a" : "#f3f4f6"}
          />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
