import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, Image, RefreshControl } from 'react-native';
import { supabase } from '../lib/supabase';
import { useWeatherStore } from '../store/useWeatherStore';
import { 
  CloudSun, 
  Users, 
  ShoppingBag, 
  Camera, 
  Database, 
  FileText, 
  HeartPulse, 
  BookOpen, 
  ShieldAlert, 
  IndianRupee,
  Trophy,
  User,
  ScanEye,
  Sprout,
  Store,
  MessageSquareHeart,
  GraduationCap,
  LandPlot,
  Stethoscope,
  Calculator,
  Dog,
  CalendarDays
} from 'lucide-react-native';

export default function DashboardScreen({ navigation }: any) {
  const [userName, setUserName] = useState('Farmer');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [farmerProfile, setFarmerProfile] = useState<any | null>(null);
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardStats, setDashboardStats] = useState({
    activeCrops: 0,
    totalProfit: 0,
    rewardPoints: 0,
    marketplaceItems: 0
  });

  const { currentWeather, locationName, insights, fetchLocalWeather } = useWeatherStore();

  const loadUserProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // Fetch Profile Data
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
          
        if (profileData) {
          setFarmerProfile(profileData);
          setUserName(profileData.full_name || 'Farmer');
          setAvatarUrl(profileData.avatar_url || null);
        }

        // Fetch Metrics
        const todayString = new Date().toISOString().split('T')[0];
        
        const { count: cropCount } = await supabase
          .from('farm_calendar')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .gte('activity_date', todayString);

        const { count: marketCount } = await supabase
          .from('marketplace')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        const { data: expenses } = await supabase
          .from('crop_expenses')
          .select('*')
          .eq('user_id', user.id);
        
        let totalProfit = 0;
        if (expenses) {
          totalProfit = expenses.reduce((sum, item) => {
            const cost = Number(item.seeds_cost || 0) + Number(item.fertilizer_cost || 0) + Number(item.machinery_cost || 0) + Number(item.other_cost || 0);
            return sum + (Number(item.earnings || 0) - cost);
          }, 0);
        }

        setDashboardStats({
          activeCrops: cropCount || 0,
          totalProfit: totalProfit,
          rewardPoints: Math.floor(totalProfit / 10),
          marketplaceItems: marketCount || 0
        });
      }
    } catch (err) {
      console.error("Dashboard load error:", err);
    } finally {
      setLoadingMetrics(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadUserProfile();
    fetchLocalWeather();
    const unsubscribe = navigation.addListener('focus', () => {
      loadUserProfile();
      fetchLocalWeather();
    });
    return unsubscribe;
  }, [navigation]);

  const onRefresh = () => {
    setRefreshing(true);
    loadUserProfile();
    fetchLocalWeather();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      {/* Top Navigation Bar - Bell Icon Completely Removed */}
      <View style={{ paddingHorizontal: 24, paddingTop: 56, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#ffffff', borderBottomWidth: 1, borderColor: '#f3f4f6' }}>
        <TouchableOpacity 
          onPress={() => navigation.navigate('Profile')}
          style={{ flexDirection: 'row', alignItems: 'center' }}
          activeOpacity={0.7}
        >
          {avatarUrl ? (
            <Image 
              source={{ uri: avatarUrl }} 
              style={{ width: 40, height: 40, borderRadius: 20, marginRight: 12, borderWidth: 1.5, borderColor: '#16a34a' }} 
            />
          ) : (
            <View style={{ width: 40, height: 40, backgroundColor: '#dcfce7', borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
              <User color="#16a34a" size={20} />
            </View>
          )}
          <View>
            <Text style={{ fontSize: 12, color: '#6b7280', fontWeight: '500' }}>Welcome back,</Text>
            <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#1f2937' }}>Hi, {userName.split(' ')[0]} 🌾</Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={{ flex: 1 }} 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#16a34a']} />}
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 }}
      >
        {/* Weather Card */}
        <TouchableOpacity 
          onPress={() => navigation.navigate('Weather')}
          style={{ backgroundColor: '#059669', padding: 20, borderRadius: 24, marginBottom: 24 }}
          activeOpacity={0.9}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={{ color: 'rgba(255, 255, 255, 0.8)', fontWeight: '500', marginBottom: 4 }}>Current Weather</Text>
              <Text style={{ fontSize: 32, fontWeight: 'bold', color: '#ffffff', marginBottom: 6 }}>
                {currentWeather ? `${currentWeather.temp}°C` : '28°C'}
              </Text>
              <Text style={{ color: '#ffffff', fontWeight: '500', marginBottom: 12 }}>
                {locationName || farmerProfile?.village || 'Chennai'}
              </Text>
              
              {/* Irrigation Advisory Badge */}
              {insights && insights.find(ins => ins.type === 'irrigation') ? (
                <View style={{ alignSelf: 'flex-start', backgroundColor: 'rgba(255, 255, 255, 0.2)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, marginTop: 4 }}>
                  <Text style={{ color: '#ffffff', fontSize: 11, fontWeight: 'bold' }}>
                    💧 {insights.find(ins => ins.type === 'irrigation').title}: {insights.find(ins => ins.type === 'irrigation').description}
                  </Text>
                </View>
              ) : (
                <View style={{ alignSelf: 'flex-start', backgroundColor: 'rgba(255, 255, 255, 0.2)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, marginTop: 4 }}>
                  <Text style={{ color: '#ffffff', fontSize: 11, fontWeight: 'bold' }}>
                    💧 Standard Irrigation: Conditions are optimal.
                  </Text>
                </View>
              )}
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <CloudSun color="white" size={48} strokeWidth={1.5} />
              {currentWeather && (
                <Text style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: 11, fontWeight: '700', marginTop: 8, textTransform: 'capitalize' }}>
                  {currentWeather.description}
                </Text>
              )}
            </View>
          </View>
        </TouchableOpacity>

        {/* Farmer Profile Section */}
        <View style={{ backgroundColor: '#ffffff', padding: 20, borderRadius: 24, borderWidth: 1, borderColor: '#f3f4f6', marginBottom: 24 }}>
          
          {/* Header Row */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              {avatarUrl ? (
                <Image 
                  source={{ uri: avatarUrl }} 
                  style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 2, borderColor: '#16a34a' }} 
                />
              ) : (
                <View style={{ width: 52, height: 52, backgroundColor: '#f0fdf4', borderRadius: 26, alignItems: 'center', justifyContent: 'center' }}>
                  <User color="#16a34a" size={24} />
                </View>
              )}
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#1f2937' }}>{userName}</Text>
                <Text style={{ fontSize: 12, color: '#9ca3af', fontWeight: '600', marginTop: 2 }}>
                  Mobile: {farmerProfile?.mobile_number ? `+91 ${farmerProfile.mobile_number}` : 'Not Set'}
                </Text>
              </View>
            </View>

            <View style={{ alignItems: 'flex-end' }}>
              <TouchableOpacity
                onPress={() => navigation.navigate('Profile')}
                style={{ backgroundColor: '#ecfdf5', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#d1fae5', marginBottom: 8 }}
              >
                <Text style={{ fontSize: 11, color: '#047857', fontWeight: '800' }}>Edit Profile ➔</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Location row */}
          <View style={{ backgroundColor: '#f9fafb', borderRadius: 16, borderWidth: 1, borderColor: '#f3f4f6', flexDirection: 'row', overflow: 'hidden' }}>
            <View style={{ flex: 1, padding: 12 }}>
              <Text style={{ fontSize: 9, color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 }}>Village</Text>
              <Text style={{ fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 4 }} numberOfLines={1}>
                {farmerProfile?.village || 'Not Set'}
              </Text>
            </View>
            
            <View style={{ width: 1, backgroundColor: '#e5e7eb', marginVertical: 12 }} />

            <View style={{ flex: 1, padding: 12 }}>
              <Text style={{ fontSize: 9, color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 }}>District</Text>
              <Text style={{ fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 4 }} numberOfLines={1}>
                {farmerProfile?.district || 'Not Set'}
              </Text>
            </View>

            <View style={{ width: 1, backgroundColor: '#e5e7eb', marginVertical: 12 }} />

            <View style={{ flex: 1, padding: 12 }}>
              <Text style={{ fontSize: 9, color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 }}>State</Text>
              <Text style={{ fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 4 }} numberOfLines={1}>
                {farmerProfile?.state || 'Not Set'}
              </Text>
            </View>
          </View>
        </View>

        {/* XP & Stats Section */}
        <View style={{ flexDirection: 'row', marginBottom: 24, gap: 12 }}>
          <View style={{ flex: 1, backgroundColor: '#ffffff', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#f3f4f6', flexDirection: 'row', alignItems: 'center' }}>
            <Trophy color="#ca8a04" size={20} />
            <View style={{ marginLeft: 8 }}>
              <Text style={{ fontSize: 10, color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase' }}>XP Points</Text>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#a16207' }}>{dashboardStats.rewardPoints}</Text>
            </View>
          </View>
          <View style={{ flex: 1, backgroundColor: '#ffffff', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#f3f4f6', flexDirection: 'row', alignItems: 'center' }}>
            <IndianRupee color="#059669" size={20} />
            <View style={{ marginLeft: 8 }}>
              <Text style={{ fontSize: 10, color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase' }}>Net Profit</Text>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#059669' }}>{dashboardStats.totalProfit}</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions Grid */}
        <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#1f2937', marginBottom: 16 }}>Farm Services</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <GridItem title="Diseases & Solutions" icon={<ScanEye color="#16a34a" size={26} strokeWidth={2.2} />} onPress={() => navigation.navigate('CropScanner')} color="#dcfce7" />
          <GridItem title="Crop Matcher" icon={<Sprout color="#2563eb" size={26} strokeWidth={2.2} />} onPress={() => navigation.navigate('SoilIntel')} color="#dbeafe" />
          <GridItem title="Market Place" icon={<Store color="#d97706" size={26} strokeWidth={2.2} />} onPress={() => navigation.navigate('Marketplace')} color="#fef3c7" />
          <GridItem title="Community" icon={<MessageSquareHeart color="#ea580c" size={26} strokeWidth={2.2} />} onPress={() => navigation.navigate('Community')} color="#ffedd5" />
          <GridItem title="Learning" icon={<GraduationCap color="#9333ea" size={26} strokeWidth={2.2} />} onPress={() => navigation.navigate('Learning')} color="#f3e8ff" />
          <GridItem title="Govt Schemes" icon={<LandPlot color="#4f46e5" size={26} strokeWidth={2.2} />} onPress={() => navigation.navigate('Schemes')} color="#e0e7ff" />
          <GridItem title="Emergency" icon={<Stethoscope color="#dc2626" size={26} strokeWidth={2.2} />} onPress={() => navigation.navigate('Emergency')} color="#fee2e2" />
          <GridItem title="Expenses" icon={<Calculator color="#059669" size={26} strokeWidth={2.2} />} onPress={() => navigation.navigate('CropExpense')} color="#d1fae5" />
          <GridItem title="Livestock Care" icon={<Dog color="#0891b2" size={26} strokeWidth={2.2} />} onPress={() => navigation.navigate('LivestockCare')} color="#cffafe" />
          <GridItem title="Farm Calendar" icon={<CalendarDays color="#ca8a04" size={26} strokeWidth={2.2} />} onPress={() => navigation.navigate('FarmCalendar')} color="#fef08a" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function GridItem({ title, icon, onPress, color }: any) {
  return (
    <TouchableOpacity 
      onPress={onPress}
      style={{ width: '48%', height: 116, marginBottom: 16, backgroundColor: '#ffffff', padding: 14, borderRadius: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#f1f5f9', shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 6, elevation: 1 }}
      activeOpacity={0.7}
    >
      <View style={{ width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 8, backgroundColor: color }}>
        {icon}
      </View>
      <Text style={{ fontWeight: '700', color: '#1e293b', textAlign: 'center', fontSize: 12 }}>{title}</Text>
    </TouchableOpacity>
  );
}