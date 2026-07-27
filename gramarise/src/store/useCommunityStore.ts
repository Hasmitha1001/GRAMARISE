import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { Alert } from 'react-native';
import * as FileSystem from 'expo-file-system';
import { decode } from 'base64-arraybuffer';

export interface Post {
  id: string;
  content: string;
  category: string;
  image_url?: string;
  video_url?: string;
  likes_count: number;
  reports_count: number;
  author_id: string;
  created_at: string;
  profiles?: { full_name: string; avatar_url: string; village: string };
  comments?: any[];
}

interface CommunityState {
  posts: Post[];
  loading: boolean;
  fetchPosts: () => Promise<void>;
  createPost: (content: string, category: string, mediaUri: string | null) => Promise<boolean>;
  deletePost: (postId: string) => Promise<boolean>;
  likePost: (postId: string, currentLikes: number) => Promise<void>;
  subscribeToRealtime: () => void;
  unsubscribeFromRealtime: () => void;
}

let postSubscription: any = null;

export const useCommunityStore = create<CommunityState>((set, get) => ({
  posts: [],
  loading: false,

  fetchPosts: async () => {
    set({ loading: true });
    
    // Fetch Posts with Profile relation and comments count
    const { data, error } = await supabase
      .from('community_posts')
      .select('*, profiles(full_name, avatar_url, village), comments(id)')
      .order('created_at', { ascending: false });

    if (!error) {
      set({ posts: data || [], loading: false });
    } else {
      set({ loading: false });
      console.error("Fetch posts error:", error);
      if (error.message?.includes('relation')) {
        Alert.alert(
          'Database Table Missing',
          'The community_posts table does not exist in your Supabase database. Please run the SQL schema migrations in your Supabase Dashboard SQL Editor.'
        );
      }
    }
  },

  createPost: async (content: string, category: string, mediaUri: string | null) => {
    set({ loading: true });
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated. Please log in first.');

      // Resiliency Check: Verify profile exists to avoid foreign key violation
      const { data: profileExists, error: profileErr } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .single();

      if (profileErr || !profileExists) {
        console.log("Profile missing for user. Creating fallback profile row...");
        const fallbackName = user.email?.split('@')[0] || 'Farmer';
        const { error: insertProfileErr } = await supabase
          .from('profiles')
          .insert({
            id: user.id,
            full_name: fallbackName,
            role: 'farmer'
          });
        if (insertProfileErr) throw new Error(`Could not register profile details: ${insertProfileErr.message}`);
      }

      let imageUrl = null;
      let videoUrl = null;

      // Handle media upload
      if (mediaUri) {
        const base64 = await FileSystem.readAsStringAsync(mediaUri, { encoding: 'base64' });
        const ext = mediaUri.split('.').pop()?.toLowerCase();
        const isVideo = ext === 'mp4' || ext === 'mov';
        const filePath = `${user.id}/${Date.now()}.${ext}`;
        const contentType = isVideo ? 'video/mp4' : 'image/jpeg';
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('marketplace-images')
          .upload(filePath, decode(base64), { contentType });

        if (uploadError) throw new Error(`Media upload failed: ${uploadError.message}`);

        const { data: { publicUrl } } = supabase.storage.from('marketplace-images').getPublicUrl(filePath);
        if (isVideo) {
          videoUrl = publicUrl;
        } else {
          imageUrl = publicUrl;
        }
      }

      const { data, error } = await supabase
        .from('community_posts')
        .insert({
          content,
          category,
          author_id: user.id,
          image_url: imageUrl,
          video_url: videoUrl,
        })
        .select('*, profiles(full_name, avatar_url, village), comments(id)')
        .single();

      if (error) throw error;

      // Add to store
      set((state) => ({
        posts: [data, ...state.posts],
        loading: false
      }));

      return true;
    } catch (err: any) {
      console.error("Create post error:", err);
      Alert.alert('Post Failed', err.message || 'Could not save post to database.');
      set({ loading: false });
      return false;
    }
  },

  deletePost: async (postId: string) => {
    set({ loading: true });
    try {
      const { error } = await supabase
        .from('community_posts')
        .delete()
        .eq('id', postId);

      if (error) throw error;

      set((state) => ({
        posts: state.posts.filter(p => p.id !== postId),
        loading: false
      }));
      return true;
    } catch (err: any) {
      console.error("Delete post error:", err);
      Alert.alert('Delete Failed', err.message || 'Could not delete post.');
      set({ loading: false });
      return false;
    }
  },

  likePost: async (postId: string, currentLikes: number) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Optimistic UI update
    set((state) => ({
      posts: state.posts.map(p => p.id === postId ? { ...p, likes_count: currentLikes + 1 } : p)
    }));

    // Update DB
    const { error } = await supabase
      .from('community_posts')
      .update({ likes_count: currentLikes + 1 })
      .eq('id', postId);

    if (error) {
      console.error("Like post error:", error);
    }
  },

  subscribeToRealtime: () => {
    const { fetchPosts } = get();

    postSubscription = supabase
      .channel('public:community_posts')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'community_posts' }, () => {
        fetchPosts(); 
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, () => {
        fetchPosts();
      })
      .subscribe();
  },

  unsubscribeFromRealtime: () => {
    if (postSubscription) supabase.removeChannel(postSubscription);
  }
}));
