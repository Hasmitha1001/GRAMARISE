import { create } from 'zustand';
import * as Location from 'expo-location';
import { supabase } from '../lib/supabase';
import { fetchWeather, generateFarmingInsights, WeatherData, ForecastData } from '../services/weatherService';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface WeatherState {
  currentWeather: WeatherData | null;
  hourlyForecast: ForecastData[];
  insights: any[];
  locationName: string;
  loading: boolean;
  error: string | null;
  fetchLocalWeather: () => Promise<void>;
  saveWeatherLog: (weather: WeatherData) => Promise<void>;
}

export const useWeatherStore = create<WeatherState>((set, get) => ({
  currentWeather: null,
  hourlyForecast: [],
  insights: [],
  locationName: 'Locating...',
  loading: true,
  error: null,

  fetchLocalWeather: async () => {
    set({ loading: true, error: null });
    
    try {
      // 1. Get GPS Permission
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        set({ error: 'Permission to access location was denied', loading: false, locationName: 'Location Denied' });
        return;
      }

      // Get registered profile village if available
      let registeredVillage = '';
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase.from('profiles').select('village').eq('id', user.id).single();
          if (profile && profile.village && profile.village !== 'Unknown Village') {
            registeredVillage = profile.village;
          }
        }
      } catch (err) {
        console.log("Could not fetch user's registered village:", err);
      }

      // 2. Get Location
      let location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // 3. Get Reverse Geocoding for Village Name
      let geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
      let locName = registeredVillage || geocode[0]?.city || geocode[0]?.district || geocode[0]?.subregion || 'Unknown Village';

      // 4. Fetch Weather Data
      const weatherData = await fetchWeather(latitude, longitude);
      
      // 5. Generate AI Insights
      const maxPop = Math.max(...weatherData.hourly.map(h => h.pop));
      const insights = generateFarmingInsights(weatherData.current, maxPop);

      // Cache locally for offline
      await AsyncStorage.setItem('cached_weather', JSON.stringify({
        current: weatherData.current,
        hourly: weatherData.hourly,
        insights,
        locationName: locName,
        timestamp: Date.now()
      }));

      set({ 
        currentWeather: weatherData.current, 
        hourlyForecast: weatherData.hourly, 
        insights,
        locationName: locName,
        loading: false 
      });

      // Sync to Supabase
      get().saveWeatherLog(weatherData.current);

    } catch (error: any) {
      console.error("Error fetching local weather:", error);
      
      // Try to load from cache
      const cached = await AsyncStorage.getItem('cached_weather');
      if (cached) {
        const parsed = JSON.parse(cached);
        set({
          currentWeather: parsed.current,
          hourlyForecast: parsed.hourly,
          insights: parsed.insights,
          locationName: `${parsed.locationName} (Offline)`,
          loading: false
        });
      } else {
        set({ error: 'Failed to fetch weather', loading: false });
      }
    }
  },

  saveWeatherLog: async (weather: WeatherData) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('weather_logs').insert({
          user_id: user.id,
          temperature: weather.temp,
          humidity: weather.humidity,
          rainfall: weather.description.includes('rain') ? 10 : 0, // Simplified
        });
      }
    } catch (err) {
      console.error("Failed to sync weather log to Supabase", err);
    }
  }
}));
