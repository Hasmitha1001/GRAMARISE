import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
  StyleSheet,
} from 'react-native';
import { ChevronLeft, PlusCircle, TrendingUp, TrendingDown } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../../lib/supabase';

export default function CropExpenseScreen({ navigation }: any) {
  const [cropName, setCropName] = useState('');
  const [seedsCost, setSeedsCost] = useState('');
  const [fertilizerCost, setFertilizerCost] = useState('');
  const [machineryCost, setMachineryCost] = useState('');
  const [otherCost, setOtherCost] = useState('');
  const [earnings, setEarnings] = useState('');
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadExpenseHistory();
  }, []);

  const loadExpenseHistory = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('crop_expenses')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        if (!error && data) {
          setHistory(data);
          await AsyncStorage.setItem('local_crop_expenses', JSON.stringify(data));
          return;
        }
      }
    } catch (e) {
      console.log('Supabase fetch failed, falling back to local storage', e);
    }
    const saved = await AsyncStorage.getItem('local_crop_expenses');
    if (saved) setHistory(JSON.parse(saved));
  };

  const handleSaveData = async () => {
    if (!cropName.trim() || !earnings.trim()) {
      Alert.alert('Missing Info', 'Please enter at least the Crop Name and Selling Price.');
      return;
    }
    const cSeeds = parseFloat(seedsCost) || 0;
    const cFertilizer = parseFloat(fertilizerCost) || 0;
    const cMachinery = parseFloat(machineryCost) || 0;
    const cOther = parseFloat(otherCost) || 0;
    const totalGained = parseFloat(earnings) || 0;

    setLoading(true);
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        Alert.alert('Auth Error', 'Could not verify user login status. Are you signed in?');
        setLoading(false);
        return;
      }
      const record = {
        user_id: user.id,
        crop_name: cropName.trim(),
        seeds_cost: cSeeds,
        fertilizer_cost: cFertilizer,
        machinery_cost: cMachinery,
        other_cost: cOther,
        earnings: totalGained,
      };
      const { data, error } = await supabase.from('crop_expenses').insert([record]).select();
      if (error) {
        Alert.alert('Database Sync Error', `${error.message}\n\nCode: ${error.code}`);
        setLoading(false);
        return;
      }
      if (!data || data.length === 0) {
        await loadExpenseHistory();
      } else {
        const updatedHistory = [data[0], ...history];
        setHistory(updatedHistory);
        await AsyncStorage.setItem('local_crop_expenses', JSON.stringify(updatedHistory));
      }
      setCropName(''); setSeedsCost(''); setFertilizerCost('');
      setMachineryCost(''); setOtherCost(''); setEarnings('');
      Alert.alert('Success 🎉', 'Crop calculation saved securely.');
    } catch (e: any) {
      Alert.alert('System Error', e.message || 'An unexpected runtime error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const calculateMetrics = (item: any) => {
    const totalCost =
      Number(item.seeds_cost || 0) +
      Number(item.fertilizer_cost || 0) +
      Number(item.machinery_cost || 0) +
      Number(item.other_cost || 0);
    const profit = Number(item.earnings || 0) - totalCost;
    const percentage = totalCost > 0 ? (profit / totalCost) * 100 : 0;
    return { totalCost, profit, percentage };
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft color="#1f2937" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Crop Expense Manager</Text>
      </View>

      {/* ── KEY FIX: ScrollView with explicit style={{ flex: 1 }} ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Entry Form */}
        <Text style={styles.sectionLabel}>Add New Harvest Record</Text>
        <View style={styles.formCard}>
          <TextInput
            placeholder="Crop Name (e.g., Rice, Tomato)"
            value={cropName}
            onChangeText={setCropName}
            style={styles.input}
            placeholderTextColor="#9ca3af"
          />

          <View style={styles.inputRow}>
            <TextInput
              placeholder="Seeds Cost (₹)"
              value={seedsCost}
              onChangeText={setSeedsCost}
              keyboardType="numeric"
              style={[styles.input, styles.inputHalf]}
              placeholderTextColor="#9ca3af"
            />
            <TextInput
              placeholder="Fertilizer/Pesticide (₹)"
              value={fertilizerCost}
              onChangeText={setFertilizerCost}
              keyboardType="numeric"
              style={[styles.input, styles.inputHalf]}
              placeholderTextColor="#9ca3af"
            />
          </View>

          <View style={styles.inputRow}>
            <TextInput
              placeholder="Water Motor/Machinery (₹)"
              value={machineryCost}
              onChangeText={setMachineryCost}
              keyboardType="numeric"
              style={[styles.input, styles.inputHalf]}
              placeholderTextColor="#9ca3af"
            />
            <TextInput
              placeholder="Other Extra Costs (₹)"
              value={otherCost}
              onChangeText={setOtherCost}
              keyboardType="numeric"
              style={[styles.input, styles.inputHalf]}
              placeholderTextColor="#9ca3af"
            />
          </View>

          <TextInput
            placeholder="Total Selling Income (₹ Amount Gained)"
            value={earnings}
            onChangeText={setEarnings}
            keyboardType="numeric"
            style={[styles.input, styles.earningsInput]}
            placeholderTextColor="#6b7280"
          />

          <TouchableOpacity
            onPress={handleSaveData}
            disabled={loading}
            style={[styles.saveBtn, { opacity: loading ? 0.7 : 1 }]}
          >
            {loading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <>
                <PlusCircle color="white" size={18} />
                <Text style={styles.saveBtnText}>Calculate Profit & Save</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* History */}
        <Text style={styles.sectionLabel}>Your Bookkeeping Logs</Text>

        {history.length === 0 && (
          <Text style={styles.emptyText}>No calculation entries recorded yet.</Text>
        )}

        {history.map((item, idx) => {
          const { totalCost, profit, percentage } = calculateMetrics(item);
          const isProfit = profit >= 0;
          return (
            <View key={item.id || idx} style={styles.historyCard}>
              <View style={styles.historyCardHeader}>
                <Text style={styles.historyCropName}>{item.crop_name}</Text>
                <Text style={styles.historyDate}>
                  {item.created_at
                    ? new Date(item.created_at).toLocaleDateString('en-IN')
                    : 'Just Now'}
                </Text>
              </View>

              <View style={styles.costSnapshot}>
                <Text style={styles.costSnapshotText}>Total Spent: ₹{totalCost}</Text>
                <Text style={styles.costSnapshotText}>Sold For: ₹{item.earnings}</Text>
              </View>

              {/* Individual Expense Breakdown */}
              <View style={styles.breakdownGrid}>
                <Text style={styles.breakdownTitle}>Expense Breakdown:</Text>
                <View style={styles.breakdownRow}>
                  <View style={styles.breakdownItem}>
                    <Text style={styles.breakdownLabel}>🌱 Seeds</Text>
                    <Text style={styles.breakdownValue}>₹{item.seeds_cost || 0}</Text>
                  </View>
                  <View style={styles.breakdownItem}>
                    <Text style={styles.breakdownLabel}>🧪 Fertilizer</Text>
                    <Text style={styles.breakdownValue}>₹{item.fertilizer_cost || 0}</Text>
                  </View>
                  <View style={styles.breakdownItem}>
                    <Text style={styles.breakdownLabel}>🚜 Machinery</Text>
                    <Text style={styles.breakdownValue}>₹{item.machinery_cost || 0}</Text>
                  </View>
                  <View style={styles.breakdownItem}>
                    <Text style={styles.breakdownLabel}>📦 Other</Text>
                    <Text style={styles.breakdownValue}>₹{item.other_cost || 0}</Text>
                  </View>
                </View>
              </View>

              <View style={[styles.profitRow, { backgroundColor: isProfit ? '#f0fdf4' : '#fef2f2' }]}>
                {isProfit ? (
                  <TrendingUp color="#16a34a" size={24} />
                ) : (
                  <TrendingDown color="#dc2626" size={24} />
                )}
                <View style={styles.profitTextBlock}>
                  <Text style={[styles.profitLabel, { color: isProfit ? '#166534' : '#991b1b' }]}>
                    {isProfit ? 'Net Profit Yield' : 'Net Loss Burden'}
                  </Text>
                  <Text style={[styles.profitAmount, { color: isProfit ? '#16a34a' : '#dc2626' }]}>
                    ₹{Math.abs(profit).toFixed(2)} ({percentage.toFixed(1)}%)
                  </Text>
                </View>
              </View>

              {!isProfit && (
                <View style={styles.tipsBox}>
                  <Text style={styles.tipsTitle}>🌾 Keep your chin up!</Text>
                  <Text style={styles.tipsBody}>
                    A single dry cycle doesn't define your fields' potential. Try sourcing seed
                    options through cooperatives or setting up drip networks to boost future net
                    numbers.
                  </Text>
                </View>
              )}
            </View>
          );
        })}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 12 : 48,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  backBtn: { padding: 8, marginLeft: -8, marginRight: 4 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#1f2937', marginLeft: 4 },

  // ── KEY FIX ──
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 60 },

  sectionLabel: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 14,
  },

  formCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 24,
    marginBottom: 28,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 11,
    fontSize: 14,
    color: '#1f2937',
    marginBottom: 10,
  },
  inputRow: { flexDirection: 'row', gap: 8 },
  inputHalf: { flex: 1 },
  earningsInput: {
    backgroundColor: '#f0fdf4',
    borderColor: '#bbf7d0',
    color: '#166534',
    fontWeight: '600',
    marginBottom: 16,
  },
  saveBtn: {
    backgroundColor: '#16a34a',
    paddingVertical: 14,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#16a34a',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  saveBtnText: { color: 'white', fontWeight: '700', fontSize: 15, marginLeft: 6 },

  emptyText: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 14,
    marginVertical: 24,
  },

  historyCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  historyCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingBottom: 10,
    marginBottom: 12,
  },
  historyCropName: { fontSize: 17, fontWeight: '700', color: '#1f2937' },
  historyDate: { fontSize: 12, color: '#9ca3af' },

  costSnapshot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  costSnapshotText: { fontSize: 13, fontWeight: '700', color: '#374151' },

  breakdownGrid: {
    backgroundColor: '#f8fafc',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 12,
  },
  breakdownTitle: { fontSize: 11, fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginBottom: 6, letterSpacing: 0.5 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' },
  breakdownItem: { width: '48%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 3, backgroundColor: 'white', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1, borderColor: '#f1f5f9' },
  breakdownLabel: { fontSize: 12, color: '#475569', fontWeight: '500' },
  breakdownValue: { fontSize: 12, fontWeight: '700', color: '#0f172a' },

  profitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  profitTextBlock: { marginLeft: 12, flex: 1 },
  profitLabel: { fontSize: 13, fontWeight: '600' },
  profitAmount: { fontSize: 20, fontWeight: '800', marginTop: 2 },

  tipsBox: {
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
    padding: 14,
    borderRadius: 14,
  },
  tipsTitle: { fontWeight: '700', color: '#78350f', marginBottom: 4, fontSize: 13 },
  tipsBody: { fontSize: 12, color: '#92400e', lineHeight: 18 },
});
