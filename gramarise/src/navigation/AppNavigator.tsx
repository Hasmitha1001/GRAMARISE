import React, { useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { ActivityIndicator, View } from 'react-native';

// Screens
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import DashboardScreen from '../screens/DashboardScreen';
import MarketplaceScreen from '../screens/marketplace/MarketplaceScreen';
import CreateJobScreen from '../screens/marketplace/CreateJobScreen';
import CreateProductScreen from '../screens/marketplace/CreateProductScreen';
import CommunityScreen from '../screens/community/CommunityScreen';
import CreatePostScreen from '../screens/community/CreatePostScreen';
import PostDetailScreen from '../screens/community/PostDetailScreen';
import WeatherScreen from '../screens/weather/WeatherScreen';
import WeatherAlertsScreen from '../screens/weather/WeatherAlertsScreen';
import CropScannerScreen from '../screens/ai/CropScannerScreen';
import ScanHistoryScreen from '../screens/ai/ScanHistoryScreen';
import SoilIntelScreen from '../screens/soil/SoilIntelScreen';
import SchemesScreen from '../screens/schemes/SchemesScreen';
import EmergencyScreen from '../screens/emergency/EmergencyScreen';
import LearningScreen from '../screens/learning/LearningScreen';
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import LivestockCareScreen from '../screens/livestockcare/LiveStockCareScreen';
import CropExpenseScreen from '../screens/cropexpense/CropExpenseScreen';
import FarmCalenderScreen from '../screens/farmcalender/FarmCalenderScreen';
import ProfileScreen from '../screens/profilescreen/ProfileScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  // Removed <NavigationContainer> from around the stack
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {session && session.user ? (
        <>
          <Stack.Screen name="Dashboard" component={DashboardScreen} />
          <Stack.Screen name="Marketplace" component={MarketplaceScreen} />
          <Stack.Screen name="CreateJob" component={CreateJobScreen} />
          <Stack.Screen name="CreateProduct" component={CreateProductScreen} />
          <Stack.Screen name="Community" component={CommunityScreen} />
          <Stack.Screen name="CreatePost" component={CreatePostScreen} />
          <Stack.Screen name="PostDetail" component={PostDetailScreen} />
          <Stack.Screen name="Weather" component={WeatherScreen} />
          <Stack.Screen name="WeatherAlerts" component={WeatherAlertsScreen} />
          <Stack.Screen name="CropScanner" component={CropScannerScreen} />
          <Stack.Screen name="ScanHistory" component={ScanHistoryScreen} />
          <Stack.Screen name="SoilIntel" component={SoilIntelScreen} />
          <Stack.Screen name="Schemes" component={SchemesScreen} />
          <Stack.Screen name="Emergency" component={EmergencyScreen} />
          <Stack.Screen name="Learning" component={LearningScreen} />
          <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
          <Stack.Screen name="LivestockCare" component={LivestockCareScreen}/>
          <Stack.Screen name="CropExpense" component={CropExpenseScreen}/>
          <Stack.Screen name="FarmCalendar" component={FarmCalenderScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Signup" component={SignupScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}