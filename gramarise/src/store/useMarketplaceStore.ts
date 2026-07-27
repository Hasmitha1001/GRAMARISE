import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { Alert } from 'react-native';

export interface Job {
  id: string;
  title: string;
  description: string;
  wage?: number;
  salary?: number;
  duration?: string;
  location: string;
  whatsapp_number: string;
  status: string;
  verified: boolean;
  ratings: number;
  posted_by: string;
  created_at: string;
  profiles?: { full_name: string; avatar_url: string; mobile_number: string };
}

export interface Product {
  id: string;
  title: string;
  description: string;
  category: string;
  price?: number;
  rental_price?: number;
  quantity?: number;
  images: string[];
  location: string;
  whatsapp_number: string;
  verified: boolean;
  ratings: number;
  seller_id: string;
  created_at: string;
  profiles?: { full_name: string; avatar_url: string; mobile_number: string };
}

interface MarketplaceState {
  jobs: Job[];
  products: Product[];
  loading: boolean;
  fetchListings: () => Promise<void>;
  deleteJob: (jobId: string) => Promise<boolean>;
  deleteProduct: (productId: string) => Promise<boolean>;
  subscribeToRealtime: () => void;
  unsubscribeFromRealtime: () => void;
}

let jobSubscription: any = null;
let productSubscription: any = null;

export const useMarketplaceStore = create<MarketplaceState>((set, get) => ({
  jobs: [],
  products: [],
  loading: false,

  fetchListings: async () => {
    set({ loading: true });
    
    // Fetch Jobs with Profile relation
    const { data: jobsData, error: jobsError } = await supabase
      .from('marketplace_jobs')
      .select('*, profiles(full_name, avatar_url, mobile_number)')
      .order('created_at', { ascending: false });
      
    // Fetch Products with Profile relation
    const { data: productsData, error: productsError } = await supabase
      .from('marketplace_products')
      .select('*, profiles(full_name, avatar_url, mobile_number)')
      .order('created_at', { ascending: false });

    if (!jobsError && !productsError) {
      set({ 
        jobs: jobsData || [], 
        products: productsData || [], 
        loading: false 
      });
    } else {
      set({ loading: false });
      if (jobsError?.message?.includes('relation') || productsError?.message?.includes('relation')) {
        Alert.alert(
          'Database Tables Missing',
          'The marketplace tables do not exist in your Supabase database. Please run the SQL schema migrations in your Supabase Dashboard SQL Editor.'
        );
      }
    }
  },

  deleteJob: async (jobId: string) => {
    set({ loading: true });
    try {
      const { error } = await supabase
        .from('marketplace_jobs')
        .delete()
        .eq('id', jobId);

      if (error) throw error;

      set((state) => ({
        jobs: state.jobs.filter(j => j.id !== jobId),
        loading: false
      }));
      return true;
    } catch (err: any) {
      console.error("Delete job error:", err);
      Alert.alert('Delete Failed', err.message || 'Could not delete job listing.');
      set({ loading: false });
      return false;
    }
  },

  deleteProduct: async (productId: string) => {
    set({ loading: true });
    try {
      const { error } = await supabase
        .from('marketplace_products')
        .delete()
        .eq('id', productId);

      if (error) throw error;

      set((state) => ({
        products: state.products.filter(p => p.id !== productId),
        loading: false
      }));
      return true;
    } catch (err: any) {
      console.error("Delete product error:", err);
      Alert.alert('Delete Failed', err.message || 'Could not delete product listing.');
      set({ loading: false });
      return false;
    }
  },

  subscribeToRealtime: () => {
    const { fetchListings } = get();

    jobSubscription = supabase
      .channel('public:marketplace_jobs')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'marketplace_jobs' }, (payload) => {
        fetchListings(); // Simple approach: refetch on any change to get joined data
      })
      .subscribe();

    productSubscription = supabase
      .channel('public:marketplace_products')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'marketplace_products' }, (payload) => {
        fetchListings();
      })
      .subscribe();
  },

  unsubscribeFromRealtime: () => {
    if (jobSubscription) supabase.removeChannel(jobSubscription);
    if (productSubscription) supabase.removeChannel(productSubscription);
  }
}));
