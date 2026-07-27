import React, { useEffect } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { useWeatherStore } from '../../store/useWeatherStore';
import { MapPin, Bell, CloudRain, Wind, Droplets, Sun, Eye, ChevronLeft } from 'lucide-react-native';
import { format } from 'date-fns';

export default function WeatherScreen({ navigation }: any) {
  const { currentWeather, hourlyForecast, insights, locationName, loading, error, fetchLocalWeather } = useWeatherStore();

  useEffect(() => {
    fetchLocalWeather();
  }, []);

  const getInsightStyle = (colorClass: string) => {
    const cls = colorClass || '';
    if (cls.includes('blue')) return { bg: '#dbeafe', text: '#1d4ed8' };
    if (cls.includes('red')) return { bg: '#fee2e2', text: '#b91c1c' };
    if (cls.includes('green')) return { bg: '#dcfce7', text: '#15803d' };
    if (cls.includes('orange')) return { bg: '#ffedd5', text: '#c2410c' };
    if (cls.includes('indigo')) return { bg: '#e0e7ff', text: '#4338ca' };
    return { bg: 'rgba(255, 255, 255, 0.1)', text: '#ffffff' };
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#0f172a', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={{ marginTop: 16, color: '#94a3b8', fontWeight: '500', fontSize: 16 }}>Fetching hyper-local weather...</Text>
      </SafeAreaView>
    );
  }

  if (error || !currentWeather) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#0f172a', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 }}>
        <Text style={{ color: '#ef4444', fontWeight: 'bold', textAlign: 'center', fontSize: 18, marginBottom: 16 }}>{error}</Text>
        <TouchableOpacity 
          onPress={fetchLocalWeather} 
          style={{ backgroundColor: '#16a34a', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 999 }}
        >
          <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0f172a' }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 24, paddingTop: 48, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 10 }}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={{ padding: 8, marginLeft: -8, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 999 }}
        >
          <ChevronLeft color="white" size={24} />
        </TouchableOpacity>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <MapPin color="white" size={16} />
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: 'white', marginLeft: 8 }}>{locationName}</Text>
        </View>
        <TouchableOpacity 
          onPress={() => navigation.navigate('WeatherAlerts')} 
          style={{ padding: 8, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 999 }}
        >
          <Bell color="white" size={20} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Main Temperature Card */}
        <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 32 }}>
          <Image 
            source={{ uri: `https://openweathermap.org/img/wn/${currentWeather.icon}@4x.png` }} 
            style={{ width: 128, height: 128 }}
          />
          <Text style={{ fontSize: 72, fontWeight: 'bold', color: 'white', letterSpacing: -2, marginTop: -16 }}>{currentWeather.temp}°</Text>
          <Text style={{ fontSize: 20, color: 'rgba(255, 255, 255, 0.8)', textTransform: 'capitalize', marginTop: 8, fontWeight: '500' }}>{currentWeather.description}</Text>
          <Text style={{ fontSize: 14, color: 'rgba(255, 255, 255, 0.6)', marginTop: 4 }}>Feels like {currentWeather.feels_like}°</Text>
        </View>

        {/* Current Metrics Grid */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 32 }}>
          <View style={{ width: '48%', backgroundColor: 'rgba(255, 255, 255, 0.08)', padding: 16, borderRadius: 24, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Droplets color="#93c5fd" size={18} />
              <Text style={{ color: 'rgba(255, 255, 255, 0.7)', marginLeft: 8, fontWeight: '500' }}>Humidity</Text>
            </View>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white' }}>{currentWeather.humidity}%</Text>
          </View>
          
          <View style={{ width: '48%', backgroundColor: 'rgba(255, 255, 255, 0.08)', padding: 16, borderRadius: 24, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Wind color="#93c5fd" size={18} />
              <Text style={{ color: 'rgba(255, 255, 255, 0.7)', marginLeft: 8, fontWeight: '500' }}>Wind</Text>
            </View>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white' }}>{currentWeather.wind_speed} m/s</Text>
          </View>

          <View style={{ width: '48%', backgroundColor: 'rgba(255, 255, 255, 0.08)', padding: 16, borderRadius: 24, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Eye color="#93c5fd" size={18} />
              <Text style={{ color: 'rgba(255, 255, 255, 0.7)', marginLeft: 8, fontWeight: '500' }}>Visibility</Text>
            </View>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white' }}>{currentWeather.visibility / 1000} km</Text>
          </View>

          <View style={{ width: '48%', backgroundColor: 'rgba(255, 255, 255, 0.08)', padding: 16, borderRadius: 24, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Sun color="#93c5fd" size={18} />
              <Text style={{ color: 'rgba(255, 255, 255, 0.7)', marginLeft: 8, fontWeight: '500' }}>UV Index</Text>
            </View>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white' }}>{currentWeather.uvi}</Text>
          </View>
        </View>

        {/* AI Farming Insights */}
        {insights && insights.length > 0 && (
          <>
            <Text style={{ fontSize: 20, fontWeight: 'bold', color: 'white', marginBottom: 16 }}>AI Farming Insights</Text>
            <View style={{ marginBottom: 32 }}>
              {insights.map((insight, idx) => {
                const styleInfo = getInsightStyle(insight.color);
                return (
                  <View 
                    key={idx} 
                    style={{ 
                      padding: 20, 
                      borderRadius: 24, 
                      marginBottom: 12, 
                      backgroundColor: styleInfo.bg,
                      borderWidth: 1,
                      borderColor: 'rgba(0, 0, 0, 0.05)'
                    }}
                  >
                    <Text style={{ fontWeight: 'bold', fontSize: 18, color: styleInfo.text, marginBottom: 8 }}>{insight.title}</Text>
                    <Text style={{ fontSize: 16, fontWeight: '500', color: styleInfo.text, opacity: 0.9 }}>{insight.description}</Text>
                  </View>
                );
              })}
            </View>
          </>
        )}

        {/* Hourly Forecast */}
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: 'white', marginBottom: 16 }}>Hourly Forecast</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 32 }}>
          {hourlyForecast.map((hour, idx) => (
            <View 
              key={idx} 
              style={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.08)', 
                padding: 16, 
                borderRadius: 24, 
                marginRight: 12, 
                alignItems: 'center', 
                width: 96,
                borderWidth: 1,
                borderColor: 'rgba(255, 255, 255, 0.05)'
              }}
            >
              <Text style={{ color: 'rgba(255, 255, 255, 0.8)', fontWeight: '500' }}>{format(new Date(hour.dt * 1000), 'ha')}</Text>
              <Image 
                source={{ uri: `https://openweathermap.org/img/wn/${hour.icon}@2x.png` }} 
                style={{ width: 48, height: 48, marginVertical: 8 }}
              />
              <Text style={{ fontSize: 20, fontWeight: 'bold', color: 'white' }}>{hour.temp}°</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
                <CloudRain color="#93c5fd" size={12} />
                <Text style={{ color: '#93c5fd', fontSize: 12, fontWeight: 'bold', marginLeft: 4 }}>{hour.pop}%</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}
