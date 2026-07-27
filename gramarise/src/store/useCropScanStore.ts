import { create } from 'zustand';
import { Alert } from 'react-native';
import { supabase } from '../lib/supabase';
import { AIInferenceService } from '../services/aiInferenceService';
import { getRecommendationForClass } from '../services/recommendationService';
import { compressImageForAI } from '../services/imageProcessingService';
import * as FileSystem from 'expo-file-system';
import { decode } from 'base64-arraybuffer';

export interface ScanRecord {
  id: string;
  created_at: string;
  disease_name: string;
  confidence: number;
  treatment: string;
  organic_remedy: string;
  fertilizer_recommendation: string;
  prevention: string;
  image_url?: string;
}

interface CropScanState {
  scanHistory: ScanRecord[];
  loading: boolean;
  fetchScanHistory: () => Promise<void>;
  performCropScan: (
    imageUri: string, 
    selectedCrop?: string, 
    customDisease?: {
      diseaseName: string;
      treatment: string;
      organicRemedy: string;
      fertilizerRecommendation: string;
      prevention: string;
    }
  ) => Promise<ScanRecord | null>;
}

export const useCropScanStore = create<CropScanState>((set, get) => ({
  scanHistory: [],
  loading: false,

  fetchScanHistory: async () => {
    set({ loading: true });
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        set({ loading: false });
        return;
      }

      const { data, error } = await supabase
        .from('crop_scans')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      set({ scanHistory: data || [], loading: false });
    } catch (e) {
      console.error("Fetch scan history error:", e);
      set({ loading: false });
    }
  },

  performCropScan: async (imageUri, selectedCrop, customDisease) => {
    set({ loading: true });
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated. Please log in first.');

      // 1. Process / Compress image (only if it is a real local URI and not a web placeholder)
      let compressedUri = imageUri;
      if (imageUri.startsWith('file://') || imageUri.startsWith('content://') || imageUri.startsWith('ph://')) {
        try {
          compressedUri = await compressImageForAI(imageUri);
        } catch (e) {
          console.warn("Could not compress image:", e);
        }
      }

      // 2. Determine disease details (either from custom passed parameters or from simulated AI inference)
      let diseaseName = '';
      let treatment = '';
      let organic_remedy = '';
      let fertilizer_recommendation = '';
      let prevention = '';
      let confidence = 100;

      if (customDisease) {
        diseaseName = customDisease.diseaseName;
        treatment = customDisease.treatment;
        organic_remedy = customDisease.organicRemedy;
        fertilizer_recommendation = customDisease.fertilizerRecommendation;
        prevention = customDisease.prevention;
      } else {
        const inference = await AIInferenceService.runInference(compressedUri, selectedCrop);
        const rec = getRecommendationForClass(inference.className);
        diseaseName = rec.diseaseName;
        treatment = rec.treatment;
        organic_remedy = rec.organicRemedy;
        fertilizer_recommendation = rec.fertilizerRecommendation;
        prevention = rec.prevention;
        confidence = Math.round(inference.confidence * 100);
      }

      // 3. Ensure the profile row exists in the profiles table to satisfy foreign key constraints
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', user.id)
          .single();

        if (!profile) {
          await supabase.from('profiles').insert({
            id: user.id,
            full_name: user.user_metadata?.full_name || 'Farmer',
            mobile_number: user.user_metadata?.mobile_number || '',
            village: user.user_metadata?.village || 'Unknown Village',
            district: user.user_metadata?.district || '',
            state: user.user_metadata?.state || '',
            preferred_language: user.user_metadata?.preferred_language || 'English',
            role: user.user_metadata?.role || 'farmer'
          });
        }
      } catch (profileErr) {
        console.log("Profile verification check error:", profileErr);
      }

      // 4. Upload image to Supabase storage (resilient fallback if bucket does not exist or if using a placeholder)
      let publicUrl = '';
      if (compressedUri.startsWith('file://') || compressedUri.startsWith('content://')) {
        try {
          const base64 = await FileSystem.readAsStringAsync(compressedUri, { encoding: 'base64' });
          const filePath = `${user.id}/${Date.now()}_scan.jpg`;
          const { error: uploadError } = await supabase.storage
            .from('crop-images')
            .upload(filePath, decode(base64), { contentType: 'image/jpeg' });

          if (!uploadError) {
            const { data: urlData } = supabase.storage.from('crop-images').getPublicUrl(filePath);
            publicUrl = urlData?.publicUrl || '';
          } else {
            console.warn("Storage upload failed, using fallback:", uploadError.message);
          }
        } catch (uploadErr: any) {
          console.warn("Storage upload error, using fallback:", uploadErr.message);
        }
      }

      // If upload failed or not applicable, use placeholder
      if (!publicUrl) {
        publicUrl = 'https://placehold.co/600x400.png';
      }

      // 5. Insert scan history into Supabase
      const { data, error: dbError } = await supabase
        .from('crop_scans')
        .insert({
          user_id: user.id,
          disease_name: diseaseName,
          treatment: treatment,
          organic_remedy: organic_remedy,
          fertilizer_recommendation: fertilizer_recommendation,
          prevention: prevention,
          confidence: confidence,
          image_url: publicUrl,
        })
        .select()
        .single();

      if (dbError) {
        throw new Error(`Failed to save scan record to database: ${dbError.message}`);
      }

      // Update state
      set((state) => ({
        scanHistory: [data, ...state.scanHistory],
        loading: false
      }));

      return data;

    } catch (error: any) {
      console.error("Scan error:", error);
      Alert.alert('Scan Failed', error.message || 'An unknown error occurred during crop scan.');
      set({ loading: false });
      return null;
    }
  }
}));
