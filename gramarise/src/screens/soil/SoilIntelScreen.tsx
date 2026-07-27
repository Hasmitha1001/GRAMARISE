import React, { useState } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, Modal, StyleSheet } from 'react-native';
import { ChevronLeft, Check, ChevronDown, Sprout, ArrowRightLeft, ShieldCheck } from 'lucide-react-native';

const SOIL_TYPES = [
  { id: 'alluvial', name: 'Alluvial Soil (Vandat Man)' },
  { id: 'black', name: 'Black Cotton Soil (Karisal Man)' },
  { id: 'red', name: 'Red Sandy Soil (Sevval Man)' },
  { id: 'laterite', name: 'Laterite Soil (Saralai Man)' },
  { id: 'arid', name: 'Desert / Arid Soil' }
];

const WATER_LEVELS = [
  { level: 'Low', desc: 'Rain-fed / Scanty irrigation' },
  { level: 'Moderate', desc: 'Canal access / Periodic borewell' },
  { level: 'Abundant', desc: 'Perennial water channel / Heavy irrigation' }
];

export default function SoilIntelScreen({ navigation }: any) {
  const [soilType, setSoilType] = useState(SOIL_TYPES[0]);
  const [waterLevel, setWaterLevel] = useState('Moderate');
  const [activePlan, setActivePlan] = useState<any | null>(null);
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [processing, setProcessing] = useState(false);

  const generateCropPlan = () => {
    setProcessing(true);

    let primaryCrops: string[] = [];
    let companionCrops = '';
    let rotationCrops = '';
    let notes = '';

    if (soilType.id === 'black') {
      companionCrops = 'Intercrop with Pigeonpea (Toor Dal) or Green Gram at a 4:1 row ratio to naturally add nitrogen back into the dense clay.';
      rotationCrops = 'Follow with Wheat, Chickpea, or Safflower during the Rabi season to leverage deep subsoil moisture.';
      if (waterLevel === 'Low') {
        primaryCrops = ['Dryland Cotton', 'Sorghum (Jowar)', 'Pearl Millet (Bajra)'];
        notes = 'Clay content retains moisture longer, but keep surface crusting loose via light harrowing.';
      } else {
        primaryCrops = ['Bt Cotton', 'Soybean', 'Groundnut', 'Sugarcane'];
        notes = 'Highly fertile matrix. Ensure drainage channels are clear to prevent waterlogging around root zones.';
      }
    } else if (soilType.id === 'red') {
      companionCrops = 'Intercrop Groundnut with Red Gram or Castor to buffer against early monsoon dry spells.';
      rotationCrops = 'Rotate with Horse Gram (Kollu) or Field Beans to fix nitrogen into the porous structure.';
      if (waterLevel === 'Abundant') {
        primaryCrops = ['Ragi (Finger Millet)', 'Maize', 'Tomato', 'Chilli'];
        notes = 'High permeability requires split fertilizer application doses; nutrients leach quickly here.';
      } else {
        primaryCrops = ['Groundnut', 'Sesame (Gingelly)', 'Cowpea', 'Small Millets'];
        notes = 'Excellent root aeration, but low natural water retention. Mulching helps stabilize soil bed dampness.';
      }
    } else if (soilType.id === 'alluvial') {
      companionCrops = 'Intercrop Sugarcane with Mustard or Potato during initial growth stages to optimize furrow spaces.';
      rotationCrops = 'Follow Paddy with Black Gram (Ulundhu) or Lentils to rebuild structure without synthetic chemical feeds.';
      if (waterLevel === 'Abundant') {
        primaryCrops = ['Rice (Paddy)', 'Sugarcane', 'Banana', 'Turmeric'];
        notes = 'Rich silt profiles support intensive high-moisture agricultural systems perfectly.';
      } else {
        primaryCrops = ['Maize', 'Wheat', 'Mustard', 'Black Gram'];
        notes = 'Highly responsive to organic compost dressings. Keeps top layer active.';
      }
    } else if (soilType.id === 'laterite') {
      companionCrops = 'Incorporate Gliricidia green manure hedges around plots to continuously feed organic leaf matter.';
      rotationCrops = 'Rotate seasonal vegetables with Sweet Potato or Tapioca to unpack dense gravelly patches.';
      primaryCrops = ['Cashew', 'Tapioca (Maravalli)', 'Rubber', 'Tea / Coffee (Highland)'];
      notes = 'Soil is inherently acidic with low phosphate content. Apply rock phosphate or bone meal amendments before sowing.';
    } else {
      companionCrops = 'Cluster Bean (Guar) acts as an ideal nitrogen-fixing windbreak row.';
      rotationCrops = 'Fallow period recommended, followed by deep winter plowing to kill insect pupae naturally.';
      primaryCrops = ['Pearl Millet (Bajra)', 'Cluster Bean', 'Moth Bean', 'Castor'];
      notes = 'Extreme drainage characteristics. Utilize drip emitters directly at target base root points.';
    }

    setTimeout(() => {
      setActivePlan({
        soilName: soilType.name,
        waterLevel,
        primaryCrops,
        companionCrops,
        rotationCrops,
        notes,
      });
      setProcessing(false);
    }, 500);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ChevronLeft color="#1f2937" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Crop Matcher</Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {activePlan === null ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Find Your Ideal Harvest</Text>
            <Text style={styles.cardSubtitle}>
              Select your local ground landscape and water profile to map your upcoming planting cycle.
            </Text>

            {/* Soil Selector */}
            <View style={{ marginBottom: 20 }}>
              <Text style={styles.label}>Select Your Soil Type</Text>
              <TouchableOpacity
                onPress={() => setIsPickerVisible(true)}
                style={styles.dropdownBtn}
              >
                <Text style={styles.dropdownText}>{soilType.name}</Text>
                <ChevronDown color="#4b5563" size={20} />
              </TouchableOpacity>
            </View>

            {/* Water Availability */}
            <View style={{ marginBottom: 24 }}>
              <Text style={styles.label}>Water Availability Profile</Text>
              {WATER_LEVELS.map((item) => {
                const isSelected = waterLevel === item.level;
                return (
                  <TouchableOpacity
                    key={item.level}
                    onPress={() => setWaterLevel(item.level)}
                    style={[styles.waterBtn, isSelected ? styles.waterBtnSelected : styles.waterBtnDefault]}
                  >
                    <View>
                      <Text style={[styles.waterLevel, isSelected ? styles.waterLevelSelected : styles.waterLevelDefault]}>
                        {item.level}{' Water'}
                      </Text>
                      <Text style={styles.waterDesc}>{item.desc}</Text>
                    </View>
                    {isSelected && (
                      <View style={styles.checkCircle}>
                        <Check color="white" size={12} strokeWidth={3} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              onPress={generateCropPlan}
              disabled={processing}
              style={styles.primaryBtn}
            >
              {processing ? (
                <ActivityIndicator color="white" />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Sprout color="white" size={20} />
                  <Text style={styles.primaryBtnText}>Match Suitable Crops</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <Text style={styles.advisoryTitle}>
              {'Harvest Advisory: '}{activePlan.soilName}
            </Text>

            {/* Main Crops */}
            <View style={styles.card}>
              <View style={styles.cardIconRow}>
                <Sprout color="#16a34a" size={22} />
                <Text style={styles.cardSectionTitle}>Recommended Main Crops</Text>
              </View>
              <View style={styles.chipRow}>
                {activePlan.primaryCrops.map((crop: string) => (
                  <View key={crop} style={styles.chip}>
                    <Text style={styles.chipText}>{crop}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.fieldNote}>{'Field Note: '}{activePlan.notes}</Text>
            </View>

            {/* Companion Intercropping */}
            <View style={styles.card}>
              <View style={styles.cardIconRow}>
                <ShieldCheck color="#2563eb" size={22} />
                <Text style={styles.cardSectionTitle}>Companion Intercropping Plan</Text>
              </View>
              <Text style={styles.bodyText}>{activePlan.companionCrops}</Text>
            </View>

            {/* Crop Rotation */}
            <View style={[styles.card, { marginBottom: 24 }]}>
              <View style={styles.cardIconRow}>
                <ArrowRightLeft color="#eab308" size={22} />
                <Text style={styles.cardSectionTitle}>Sequential Crop Rotation</Text>
              </View>
              <Text style={styles.bodyText}>{activePlan.rotationCrops}</Text>
            </View>

            <TouchableOpacity
              onPress={() => setActivePlan(null)}
              style={styles.secondaryBtn}
            >
              <Text style={styles.secondaryBtnText}>Check Another Configuration</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Soil Picker Modal */}
      <Modal visible={isPickerVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Soil Group</Text>
              <TouchableOpacity onPress={() => setIsPickerVisible(false)} style={styles.doneBtn}>
                <Text style={styles.doneBtnText}>Done</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={{ paddingHorizontal: 24, paddingTop: 16 }}>
              <View style={styles.soilList}>
                {SOIL_TYPES.map((type, index) => {
                  const isSelected = soilType.id === type.id;
                  const isLast = index === SOIL_TYPES.length - 1;
                  return (
                    <TouchableOpacity
                      key={type.id}
                      onPress={() => {
                        setSoilType(type);
                        setIsPickerVisible(false);
                      }}
                      style={[styles.soilRow, !isLast && styles.soilRowBorder]}
                    >
                      <Text style={[styles.soilName, isSelected && styles.soilNameSelected]}>
                        {type.name}
                      </Text>
                      {isSelected && <Check color="#16a34a" size={18} strokeWidth={3} />}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f9fafb' },
  header: {
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 24,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { padding: 8, marginLeft: -8 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginLeft: 8 },

  card: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 4 },
  cardSubtitle: { fontSize: 14, color: '#6b7280', marginBottom: 24 },
  cardIconRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  cardSectionTitle: { fontSize: 15, fontWeight: 'bold', color: '#111827', marginLeft: 8 },

  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },

  dropdownBtn: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownText: { fontSize: 16, color: '#111827', fontWeight: '500' },

  waterBtn: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  waterBtnSelected: { backgroundColor: 'rgba(22,163,74,0.1)', borderColor: '#16a34a' },
  waterBtnDefault: { backgroundColor: '#f9fafb', borderColor: '#e5e7eb' },
  waterLevel: { fontSize: 16, fontWeight: 'bold' },
  waterLevelSelected: { color: '#16a34a' },
  waterLevelDefault: { color: '#111827' },
  waterDesc: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  checkCircle: {
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: '#16a34a', alignItems: 'center', justifyContent: 'center',
  },

  primaryBtn: {
    backgroundColor: '#16a34a',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 18, marginLeft: 8 },

  advisoryTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 16 },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  chip: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#dcfce7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginRight: 8,
    marginBottom: 8,
  },
  chipText: { color: '#166534', fontWeight: 'bold', fontSize: 14 },
  fieldNote: { fontSize: 12, color: '#6b7280', fontStyle: 'italic', marginTop: 8 },
  bodyText: { fontSize: 16, color: '#374151', lineHeight: 26 },

  secondaryBtn: {
    backgroundColor: '#f3f4f6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 48,
  },
  secondaryBtnText: { fontWeight: 'bold', color: '#374151', fontSize: 16 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '60%',
    paddingBottom: 40,
  },
  modalHeader: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  doneBtn: { paddingVertical: 4, paddingHorizontal: 12, backgroundColor: '#f3f4f6', borderRadius: 999 },
  doneBtnText: { fontSize: 14, fontWeight: '600', color: '#4b5563' },

  soilList: {
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  soilRow: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  soilRowBorder: { borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  soilName: { fontSize: 16, color: '#374151' },
  soilNameSelected: { color: '#16a34a', fontWeight: 'bold' },
});