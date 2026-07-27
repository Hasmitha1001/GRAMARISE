import { create } from 'zustand';
import { Alert } from 'react-native';
import { supabase } from '../lib/supabase';

export interface SoilReport {
  id: string;
  created_at: string;
  soil_type: string;
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  score: number;
  crop_suitability: string;
  fertilizer_recommendation: string;
}

interface SoilState {
  reports: SoilReport[];
  loading: boolean;
  fetchReports: () => Promise<void>;
  generateSoilReport: (metrics: {
    soil_type: string;
    ph: number;
    nitrogen: number;
    phosphorus: number;
    potassium: number;
  }) => Promise<SoilReport | null>;
}

export const useSoilStore = create<SoilState>((set, get) => ({
  reports: [],
  loading: false,

  fetchReports: async () => {
    set({ loading: true });
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        set({ loading: false });
        return;
      }

      const { data, error } = await supabase
        .from('soil_reports')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const mapped = (data || []).map((rep: any) => {
        let suitability = 'Beans, Peas, Root Vegetables';
        let fertilizer = 'Apply organic nitrogen compost.';

        if (rep.ai_recommendation && rep.ai_recommendation.includes('. Fertilizer: ')) {
          const parts = rep.ai_recommendation.split('. Fertilizer: ');
          suitability = parts[0];
          fertilizer = parts[1];
        } else if (rep.ai_recommendation) {
          suitability = rep.ai_recommendation;
        }

        return {
          id: rep.id,
          created_at: rep.created_at,
          soil_type: rep.soil_type || 'Unknown',
          ph: rep.ph,
          nitrogen: rep.nitrogen,
          phosphorus: rep.phosphorus,
          potassium: rep.potassium,
          score: rep.crop_suitability_score || 80,
          crop_suitability: suitability,
          fertilizer_recommendation: fertilizer
        };
      });
      set({ reports: mapped, loading: false });
    } catch (error: any) {
      console.error("Fetch reports error:", error);
      set({ loading: false });
    }
  },

  generateSoilReport: async (metrics) => {
    set({ loading: true });
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // 1. Calculate realistic health score based on optimal ranges: 
      // pH: 6.0-7.0 (optimal 6.5), N: 40-80 ppm, P: 20-50 ppm, K: 30-80 ppm
      let phDiff = Math.abs(metrics.ph - 6.5);
      let nDiff = metrics.nitrogen < 40 ? (40 - metrics.nitrogen) * 0.6 : metrics.nitrogen > 90 ? (metrics.nitrogen - 90) * 0.4 : 0;
      let pDiff = metrics.phosphorus < 20 ? (20 - metrics.phosphorus) * 0.7 : metrics.phosphorus > 60 ? (metrics.phosphorus - 60) * 0.5 : 0;
      let kDiff = metrics.potassium < 30 ? (30 - metrics.potassium) * 0.7 : metrics.potassium > 80 ? (metrics.potassium - 80) * 0.5 : 0;
      const score = Math.max(35, Math.round(100 - (phDiff * 15) - nDiff - pDiff - kDiff));

      // 2. Determine Suitable Crops based on Soil Type and pH
      let crops: string[] = [];
      const soil = metrics.soil_type.toLowerCase();
      
      if (soil.includes('clay')) {
        if (metrics.ph >= 6.0) crops = ['Rice', 'Wheat', 'Broccoli', 'Cabbage', 'Cauliflower'];
        else crops = ['Potato', 'Rice', 'Soybeans', 'Linseed'];
      } else if (soil.includes('sand')) {
        if (metrics.ph >= 5.5 && metrics.ph <= 6.5) crops = ['Peanuts', 'Watermelon', 'Sweet Potato', 'Carrots', 'Radish'];
        else crops = ['Cashew', 'Cassava', 'Coconut', 'Watermelon'];
      } else if (soil.includes('loam') || soil.includes('loamy')) {
        if (metrics.ph >= 6.0 && metrics.ph <= 7.0) crops = ['Tomato', 'Maize (Corn)', 'Cotton', 'Sugarcane', 'Chickpeas', 'Wheat'];
        else if (metrics.ph < 6.0) crops = ['Potato', 'Soybean', 'Oats', 'Groundnut'];
        else crops = ['Barley', 'Mustard', 'Alfalfa', 'Onion'];
      } else {
        // Fallback or other soil categories
        if (metrics.ph < 6.0) crops = ['Potatoes', 'Sweet Potatoes', 'Peanuts', 'Cassava'];
        else if (metrics.ph > 7.5) crops = ['Barley', 'Cotton', 'Mustard', 'Sugar Beet'];
        else crops = ['Rice', 'Wheat', 'Beans', 'Corn', 'Sunflower'];
      }
      
      if (crops.length === 0) {
        crops = ['Beans', 'Peas', 'Fodder Grasses'];
      }
      
      const suitability = crops.join(', ');

      // 3. Determine Fertilizers & Amendments dynamically
      let recommendations: string[] = [];
      
      // pH amendments
      if (metrics.ph < 5.8) {
        recommendations.push(`Soil is acidic (pH ${metrics.ph}). Apply agricultural lime (calcium carbonate) or dolomite lime to raise the pH to optimal levels.`);
      } else if (metrics.ph > 7.6) {
        recommendations.push(`Soil is alkaline (pH ${metrics.ph}). Apply elemental sulfur or aluminum sulfate to reduce the pH and prevent nutrient lockup.`);
      }

      // NPK amendments
      if (metrics.nitrogen < 40) {
        recommendations.push(`Nitrogen (N) is deficient (${metrics.nitrogen} ppm). Apply nitrogenous fertilizers such as Urea or Ammonium Nitrate, or incorporate green manure/clover.`);
      } else if (metrics.nitrogen > 100) {
        recommendations.push(`Nitrogen (N) is excessively high (${metrics.nitrogen} ppm), which might delay maturity. Avoid N-based fertilizers; apply organic compost to balance.`);
      }

      if (metrics.phosphorus < 20) {
        recommendations.push(`Phosphorus (P) is low (${metrics.phosphorus} ppm). Apply Single Superphosphate (SSP), Diammonium Phosphate (DAP), or organic bone meal to stimulate root development.`);
      }

      if (metrics.potassium < 30) {
        recommendations.push(`Potassium (K) is low (${metrics.potassium} ppm). Apply Muriate of Potash (MOP), Potassium Sulfate, or organic wood ash to enhance pest resistance.`);
      }

      if (recommendations.length === 0) {
        recommendations.push('Nutrient and pH levels are optimal. Maintain soil health by adding balanced organic mulch or vermicompost before the next sowing season.');
      }

      const fertilizer = recommendations.join(' ');

      // 4. Save to Supabase
      const { data, error } = await supabase
        .from('soil_reports')
        .insert({
          user_id: user.id,
          soil_type: metrics.soil_type,
          ph: metrics.ph,
          nitrogen: metrics.nitrogen,
          phosphorus: metrics.phosphorus,
          potassium: metrics.potassium,
          humidity: 60, 
          rainfall: 800, 
          crop_suitability_score: score,
          ai_recommendation: `${suitability}. Fertilizer: ${fertilizer}`
        })
        .select()
        .single();

      if (error) throw error;

      const mappedReport: SoilReport = {
        id: data.id,
        created_at: data.created_at,
        soil_type: data.soil_type,
        ph: data.ph,
        nitrogen: data.nitrogen,
        phosphorus: data.phosphorus,
        potassium: data.potassium,
        score: data.crop_suitability_score,
        crop_suitability: suitability,
        fertilizer_recommendation: fertilizer
      };

      set((state) => ({
        reports: [mappedReport, ...state.reports],
        loading: false
      }));

      return mappedReport;

    } catch (err: any) {
      console.error("Soil AI error:", err);
      Alert.alert('Analysis Failed', err.message || 'Could not save soil report to database.');
      set({ loading: false });
      return null;
    }
  }
}));
