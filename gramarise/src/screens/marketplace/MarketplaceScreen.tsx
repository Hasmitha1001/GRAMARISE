import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  TextInput,
  Platform,
  StyleSheet,
} from 'react-native';
import { ChevronLeft, Search, Plus, Briefcase, ShoppingBag, X } from 'lucide-react-native';
import { useMarketplaceStore } from '../../store/useMarketplaceStore';
import JobCard from '../../components/marketplace/JobCard';
import ProductCard from '../../components/marketplace/ProductCard';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';

export default function MarketplaceScreen({ navigation }: any) {
  const { jobs, products, loading, fetchListings, subscribeToRealtime, unsubscribeFromRealtime } =
    useMarketplaceStore();
  const [activeTab, setActiveTab] = useState<'jobs' | 'products'>('jobs');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFabMenu, setShowFabMenu] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      fetchListings();
      subscribeToRealtime();
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) setCurrentUserId(user.id);
      });
      return () => unsubscribeFromRealtime();
    }, []),
  );

  const filteredJobs = jobs.filter(
    j =>
      j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.location.toLowerCase().includes(searchQuery.toLowerCase()),
  );
  const filteredProducts = products.filter(
    p =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ChevronLeft color="#1f2937" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Marketplace</Text>
        </View>

        {/* Search */}
        <View style={styles.searchRow}>
          <Search color="#9ca3af" size={20} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search jobs, equipment, produce..."
            placeholderTextColor="#9ca3af"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Tabs */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            onPress={() => setActiveTab('jobs')}
            style={[styles.tabItem, activeTab === 'jobs' && styles.tabItemActive]}
          >
            <Text style={[styles.tabText, activeTab === 'jobs' && styles.tabTextActive]}>
              Farming Jobs
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('products')}
            style={[styles.tabItem, activeTab === 'products' && styles.tabItemActive]}
          >
            <Text style={[styles.tabText, activeTab === 'products' && styles.tabTextActive]}>
              Products / Rent
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── KEY FIX: FlatList with proper flex + no flexGrow:1 ── */}
      <View style={styles.listWrapper}>
        {loading && jobs.length === 0 && products.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#16a34a" />
          </View>
        ) : (
          <FlatList
            data={(activeTab === 'jobs' ? filteredJobs : filteredProducts) as any[]}
            keyExtractor={(item: any) => item.id}
            renderItem={({ item }) =>
              activeTab === 'jobs' ? (
                <JobCard job={item as any} currentUserId={currentUserId} />
              ) : (
                <ProductCard product={item as any} currentUserId={currentUserId} />
              )
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No listings found.</Text>
              </View>
            }
          />
        )}
      </View>

      {/* FAB overlay */}
      {showFabMenu && (
        <TouchableOpacity
          style={styles.fabOverlay}
          activeOpacity={1}
          onPress={() => setShowFabMenu(false)}
        >
          <View style={styles.fabMenu}>
            <TouchableOpacity
              onPress={() => {
                setShowFabMenu(false);
                navigation.navigate('CreateJob');
              }}
              style={styles.fabMenuItem}
            >
              <Text style={styles.fabMenuItemText}>Post a Job</Text>
              <View style={styles.fabMenuIconJob}>
                <Briefcase color="#16a34a" size={20} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setShowFabMenu(false);
                navigation.navigate('CreateProduct');
              }}
              style={[styles.fabMenuItem, { marginBottom: 0 }]}
            >
              <Text style={styles.fabMenuItemText}>Sell / Rent Product</Text>
              <View style={styles.fabMenuIconProduct}>
                <ShoppingBag color="#2563eb" size={20} />
              </View>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      )}

      {/* FAB Button */}
      <TouchableOpacity
        onPress={() => setShowFabMenu(!showFabMenu)}
        style={styles.fab}
      >
        {showFabMenu ? <X color="white" size={28} /> : <Plus color="white" size={28} />}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 12 : 48,
    paddingBottom: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 10,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backBtn: { padding: 8, marginLeft: -8, marginRight: 8 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#1f2937' },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: '#f9fafb',
    marginBottom: 14,
  },
  searchInput: { flex: 1, marginLeft: 12, fontSize: 15, color: '#1f2937' },

  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    padding: 4,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabItemActive: {
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: { fontWeight: '600', fontSize: 14, color: '#6b7280' },
  tabTextActive: { color: '#16a34a' },

  // ── KEY FIX ──
  listWrapper: {
    flex: 1,           // fills all space below the header
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  listContent: {
    paddingBottom: 100, // space for FAB — NO flexGrow: 1
  },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 80 },
  emptyText: { fontSize: 16, color: '#6b7280' },

  fabOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    zIndex: 40,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingBottom: 96,
    paddingRight: 24,
  },
  fabMenu: { alignItems: 'flex-end' },
  fabMenuItem: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
    marginBottom: 14,
  },
  fabMenuItemText: { fontWeight: '700', color: '#1f2937', marginRight: 12, fontSize: 14 },
  fabMenuIconJob: { width: 40, height: 40, backgroundColor: '#f0fdf4', borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  fabMenuIconProduct: { width: 40, height: 40, backgroundColor: '#eff6ff', borderRadius: 20, alignItems: 'center', justifyContent: 'center' },

  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    backgroundColor: '#16a34a',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#16a34a',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 50,
  },
});
