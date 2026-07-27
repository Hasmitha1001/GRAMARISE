import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
} from 'react-native';
import {
  ChevronLeft,
  Search,
  Sparkles,
  CheckCircle2,
  ShieldAlert,
  BookOpen,
  AlertCircle,
  Bookmark,
} from 'lucide-react-native';
import { useCropScanStore } from '../../store/useCropScanStore';
import { CROP_DISEASE_DATABASE, CropInfo, CropDiseaseInfo } from '../../services/cropDiseaseDatabase';

export default function CropScannerScreen({ navigation }: any) {
  const { performCropScan, loading } = useCropScanStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeCrop, setActiveCrop] = useState<CropInfo | null>(null);
  const [activeDisease, setActiveDisease] = useState<CropDiseaseInfo | null>(null);

  const categories = ['All', 'Cereals', 'Vegetables', 'Fruits', 'Cash Crops', 'Legumes', 'Spices & Tubers'];

  const filteredCrops = CROP_DISEASE_DATABASE.filter(crop => {
    const matchesSearch =
      crop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      crop.diseases.some(d => d.diseaseName.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || crop.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSaveToHistory = async (disease: CropDiseaseInfo) => {
    try {
      const placeholderImage = 'https://placehold.co/600x400.png';
      const result = await performCropScan(placeholderImage, activeCrop?.name, {
        diseaseName: disease.diseaseName,
        treatment: disease.chemicalTreatment,
        organicRemedy: disease.organicRemedy,
        fertilizerRecommendation: disease.fertilizerRecommendation,
        prevention: disease.prevention,
      });
      if (result) {
        Alert.alert('Saved to Logs', `Successfully saved "${disease.diseaseName}" details to your crop history log.`);
      } else {
        Alert.alert('Failed to Save', 'Could not save solution to logs. Check your database connection.');
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'An error occurred while saving.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ChevronLeft color="#1f2937" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Crop Disease Solutions</Text>
        </View>
      </View>

      {/* ── KEY FIX: outer container is flex:1 ── */}
      <View style={styles.body}>
        {!activeCrop ? (
          // ── CROP LIST VIEW ──
          <View style={styles.body}>
            {/* Search */}
            <View style={styles.searchRow}>
              <Search color="#9ca3af" size={20} />
              <TextInput
                placeholder="Search 55+ crops or diseases..."
                placeholderTextColor="#9ca3af"
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            {/* Category pills — horizontal scroll, fixed height, does NOT grow */}
            <View style={styles.categoryWrapper}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryContent}
              >
                {categories.map(cat => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setSelectedCategory(cat)}
                    style={[
                      styles.categoryPill,
                      selectedCategory === cat ? styles.categoryPillActive : styles.categoryPillInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryPillText,
                        { color: selectedCategory === cat ? 'white' : '#4b5563' },
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Crop grid — vertical scroll, takes remaining space */}
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.cropGrid}
              showsVerticalScrollIndicator={false}
            >
              {filteredCrops.map(crop => (
                <TouchableOpacity
                  key={crop.name}
                  onPress={() => {
                    setActiveCrop(crop);
                    setActiveDisease(null);
                  }}
                  style={styles.cropCard}
                >
                  <View style={styles.cropIconCircle}>
                    <BookOpen color="#16a34a" size={20} />
                  </View>
                  <Text style={styles.cropName} numberOfLines={1}>{crop.name}</Text>
                  <Text style={styles.cropCategory}>{crop.category}</Text>
                  <Text style={styles.cropDiseaseCount}>
                    {crop.diseases.length} {crop.diseases.length === 1 ? 'Disease' : 'Diseases'}
                  </Text>
                </TouchableOpacity>
              ))}

              {filteredCrops.length === 0 && (
                <View style={styles.emptyState}>
                  <AlertCircle color="#9ca3af" size={40} />
                  <Text style={styles.emptyStateText}>No crops found matching criteria.</Text>
                </View>
              )}

              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        ) : (
          // ── DISEASE DETAIL VIEW ──
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.detailScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Back */}
            <TouchableOpacity
              onPress={() => { setActiveCrop(null); setActiveDisease(null); }}
              style={styles.backToCrops}
            >
              <ChevronLeft color="#16a34a" size={16} />
              <Text style={styles.backToCropsText}>Back to Crops List</Text>
            </TouchableOpacity>

            {/* Crop header card */}
            <View style={styles.cropDetailCard}>
              <View style={styles.cropDetailCardTop}>
                <Text style={styles.cropDetailName}>{activeCrop.name}</Text>
                <View style={styles.cropDetailBadge}>
                  <Text style={styles.cropDetailBadgeText}>{activeCrop.category}</Text>
                </View>
              </View>
              <Text style={styles.cropDetailHint}>
                Select a disease affecting the {activeCrop.name} crop to view solutions:
              </Text>
            </View>

            {/* Disease list */}
            {activeCrop.diseases.map(disease => {
              const isActive = activeDisease?.diseaseName === disease.diseaseName;
              return (
                <View key={disease.diseaseName} style={styles.diseaseCard}>
                  <TouchableOpacity
                    onPress={() => setActiveDisease(isActive ? null : disease)}
                    style={styles.diseaseCardHeader}
                  >
                    <View style={styles.diseaseCardHeaderLeft}>
                      <Text style={styles.diseaseName}>{disease.diseaseName}</Text>
                      {!isActive && (
                        <Text style={styles.diseaseSymptomPreview} numberOfLines={1}>
                          {disease.symptoms}
                        </Text>
                      )}
                    </View>
                    <Text style={styles.diseaseToggleText}>{isActive ? 'Hide Info' : 'Show Info'}</Text>
                  </TouchableOpacity>

                  {isActive && (
                    <View style={styles.diseaseBody}>
                      {/* Symptoms */}
                      <View style={styles.diseaseSection}>
                        <View style={styles.diseaseSectionHeader}>
                          <AlertCircle color="#ea580c" size={16} />
                          <Text style={styles.diseaseSectionLabel}>Symptoms</Text>
                        </View>
                        <Text style={styles.diseaseSectionBody}>{disease.symptoms}</Text>
                      </View>

                      {/* Organic Remedy */}
                      <View style={styles.diseaseSection}>
                        <View style={styles.diseaseSectionHeader}>
                          <ShieldAlert color="#16a34a" size={16} />
                          <Text style={styles.diseaseSectionLabel}>Organic Remedy</Text>
                        </View>
                        <Text style={styles.diseaseSectionBody}>{disease.organicRemedy}</Text>
                      </View>

                      {/* Chemical Treatment */}
                      <View style={styles.diseaseSection}>
                        <View style={styles.diseaseSectionHeader}>
                          <CheckCircle2 color="#3b82f6" size={16} />
                          <Text style={styles.diseaseSectionLabel}>Chemical Treatment</Text>
                        </View>
                        <Text style={styles.diseaseSectionBody}>{disease.chemicalTreatment}</Text>
                      </View>

                      {/* Fertilizer */}
                      <View style={styles.diseaseSection}>
                        <View style={styles.diseaseSectionHeader}>
                          <Sparkles color="#eab308" size={16} />
                          <Text style={styles.diseaseSectionLabel}>Fertilizer Advisory</Text>
                        </View>
                        <Text style={styles.diseaseSectionBody}>{disease.fertilizerRecommendation}</Text>
                      </View>

                      {/* Prevention */}
                      <View style={styles.diseaseSection}>
                        <View style={styles.diseaseSectionHeader}>
                          <CheckCircle2 color="#9ca3af" size={16} />
                          <Text style={styles.diseaseSectionLabel}>Prevention</Text>
                        </View>
                        <Text style={styles.diseaseSectionBody}>{disease.prevention}</Text>
                      </View>


                    </View>
                  )}
                </View>
              );
            })}

            <View style={{ height: 40 }} />
          </ScrollView>
        )}
      </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 12 : 48,
    paddingBottom: 16,
    paddingHorizontal: 24,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    zIndex: 10,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { padding: 8, marginLeft: -8 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#1f2937', marginLeft: 4 },
  logsBtn: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  logsBtnText: { fontWeight: '700', color: '#374151', fontSize: 13 },

  // ── KEY FIX ──
  body: { flex: 1, paddingHorizontal: 24, paddingTop: 16 },
  scroll: { flex: 1 },

  searchRow: {
    backgroundColor: 'white',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
    marginBottom: 14,
  },
  searchInput: { flex: 1, marginLeft: 12, fontSize: 15, color: '#1f2937' },

  categoryWrapper: { marginBottom: 14 },
  categoryContent: { paddingRight: 8 },
  categoryPill: {
    marginRight: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryPillActive: { backgroundColor: '#16a34a', borderColor: '#16a34a' },
  categoryPillInactive: { backgroundColor: 'white', borderColor: '#e5e7eb' },
  categoryPillText: { fontWeight: '700', fontSize: 13 },

  cropGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cropCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  cropIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0fdf4',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  cropName: { fontWeight: '700', color: '#1f2937', fontSize: 15 },
  cropCategory: { color: '#9ca3af', fontSize: 12, marginTop: 2 },
  cropDiseaseCount: { color: '#16a34a', fontWeight: '700', fontSize: 12, marginTop: 6 },

  emptyState: { width: '100%', paddingVertical: 40, alignItems: 'center' },
  emptyStateText: { color: '#6b7280', fontWeight: '500', marginTop: 8, fontSize: 14 },

  detailScrollContent: { paddingBottom: 40 },

  backToCrops: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, marginBottom: 6 },
  backToCropsText: { color: '#16a34a', fontWeight: '700', fontSize: 14, marginLeft: 2 },

  cropDetailCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 16,
  },
  cropDetailCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cropDetailName: { fontSize: 26, fontWeight: '800', color: '#1f2937' },
  cropDetailBadge: { backgroundColor: '#dcfce7', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  cropDetailBadgeText: { color: '#166534', fontSize: 12, fontWeight: '700' },
  cropDetailHint: { fontSize: 13, color: '#6b7280' },

  diseaseCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  diseaseCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    backgroundColor: '#f9fafb',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  diseaseCardHeaderLeft: { flex: 1, paddingRight: 12 },
  diseaseName: { fontWeight: '700', color: '#1f2937', fontSize: 16 },
  diseaseSymptomPreview: { color: '#6b7280', fontSize: 12, marginTop: 3 },
  diseaseToggleText: { color: '#16a34a', fontWeight: '700', fontSize: 13 },

  diseaseBody: { padding: 18 },
  diseaseSection: { marginBottom: 16 },
  diseaseSectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  diseaseSectionLabel: { fontSize: 13, fontWeight: '700', color: '#374151', marginLeft: 8 },
  diseaseSectionBody: { fontSize: 13, color: '#4b5563', lineHeight: 20, marginLeft: 24 },

  saveLogBtn: {
    backgroundColor: '#16a34a',
    paddingVertical: 14,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
    shadowColor: '#16a34a',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  saveLogBtnText: { color: 'white', fontWeight: '700', fontSize: 14, marginLeft: 6 },
});