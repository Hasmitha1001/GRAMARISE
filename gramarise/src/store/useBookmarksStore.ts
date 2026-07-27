import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Job, Product } from './useMarketplaceStore';

interface BookmarksState {
  savedJobs: Job[];
  savedProducts: Product[];
  loadBookmarks: () => Promise<void>;
  toggleJobBookmark: (job: Job) => Promise<void>;
  toggleProductBookmark: (product: Product) => Promise<void>;
  isJobBookmarked: (jobId: string) => boolean;
  isProductBookmarked: (productId: string) => boolean;
}

export const useBookmarksStore = create<BookmarksState>((set, get) => ({
  savedJobs: [],
  savedProducts: [],

  loadBookmarks: async () => {
    try {
      const jobsStr = await AsyncStorage.getItem('saved_jobs');
      const productsStr = await AsyncStorage.getItem('saved_products');
      set({
        savedJobs: jobsStr ? JSON.parse(jobsStr) : [],
        savedProducts: productsStr ? JSON.parse(productsStr) : []
      });
    } catch (e) {
      console.error("Error loading bookmarks:", e);
    }
  },

  toggleJobBookmark: async (job: Job) => {
    const { savedJobs } = get();
    const exists = savedJobs.some(j => j.id === job.id);
    let updated: Job[];
    if (exists) {
      updated = savedJobs.filter(j => j.id !== job.id);
    } else {
      updated = [...savedJobs, job];
    }
    set({ savedJobs: updated });
    await AsyncStorage.setItem('saved_jobs', JSON.stringify(updated));
  },

  toggleProductBookmark: async (product: Product) => {
    const { savedProducts } = get();
    const exists = savedProducts.some(p => p.id === product.id);
    let updated: Product[];
    if (exists) {
      updated = savedProducts.filter(p => p.id !== product.id);
    } else {
      updated = [...savedProducts, product];
    }
    set({ savedProducts: updated });
    await AsyncStorage.setItem('saved_products', JSON.stringify(updated));
  },

  isJobBookmarked: (jobId: string) => {
    return get().savedJobs.some(j => j.id === jobId);
  },

  isProductBookmarked: (productId: string) => {
    return get().savedProducts.some(p => p.id === productId);
  }
}));
