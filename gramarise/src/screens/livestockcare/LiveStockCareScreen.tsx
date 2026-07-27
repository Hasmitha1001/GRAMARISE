import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  StyleSheet,
} from 'react-native';
import {
  ChevronLeft,
  ShieldAlert,
  Activity,
  Check,
  AlertTriangle,
  PlusCircle,
} from 'lucide-react-native';

const ANIMAL_TYPES = [
  { id: 'cattle', name: 'Cattle / Cow / Buffalo', icon: '🐄' },
  { id: 'goat', name: 'Goat / Sheep', icon: '🐐' },
  { id: 'poultry', name: 'Poultry / Chicken', icon: '🐓' },
];

const SYMPTOM_MATRIX: Record<string, { id: string; label: string }[]> = {
  cattle: [
    { id: 'fever', label: 'High Body Temperature / Fever' },
    { id: 'blisters', label: 'Blisters/Ulcers on Mouth or Hooves' },
    { id: 'skin_nodules', label: 'Hard Skin Nodules / Lumps on Body' },
    { id: 'saliva', label: 'Excessive Foamy or Ropy Salivation' },
    { id: 'milk', label: 'Abrupt Drop in Milk Yield / Mastitis' },
    { id: 'appetite', label: 'Sudden Loss of Appetite / Lethargy' },
    { id: 'bleeding', label: 'Dark Blood Oozing from Natural Orifices' },
    { id: 'abortion', label: 'Late-Term Abortion / Retained Placenta' },
  ],
  goat: [
    { id: 'cough', label: 'Continuous Coughing / Heavy Breathing' },
    { id: 'nasal_crust', label: 'Mouth Sores / Crusty Nasal Discharge' },
    { id: 'diarrhea', label: 'Severe Foul-smelling or Bloody Diarrhea' },
    { id: 'limping', label: 'Limping / Swollen Hooves & Joints' },
    { id: 'weakness', label: 'Extreme Weakness / Recumbency (Inability to stand)' },
    { id: 'rapid_death', label: 'Sudden Shock-Induced Death within 24 Hours' },
  ],
  poultry: [
    { id: 'breathing', label: 'Respiratory Distress / Gasping / Gurgling' },
    { id: 'egg_drop', label: 'Sudden Drop in Egg Production / Soft Shells' },
    { id: 'comb', label: 'Dull, Cyanotic (Blue/Discolored) Comb & Wattles' },
    { id: 'neurological', label: 'Twisted Necks / Paralyzed Wings / Tremors' },
    { id: 'swelling', label: 'Swollen Head, Face, and Eyelids' },
    { id: 'mortality', label: 'High Spontaneous/Sudden Flock Mortality Rate' },
  ],
};

export default function LivestockCareScreen({ navigation }: any) {
  const [selectedAnimal, setSelectedAnimal] = useState(ANIMAL_TYPES[0]);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [activeAdvisory, setActiveAdvisory] = useState<any | null>(null);
  const [processing, setProcessing] = useState(false);

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id],
    );
  };

  const handleAnimalChange = (animal: (typeof ANIMAL_TYPES)[0]) => {
    setSelectedAnimal(animal);
    setSelectedSymptoms([]);
    setActiveAdvisory(null);
  };

  const computeTriageReport = () => {
    setProcessing(true);

    let urgency = 'Low Baseline Risk';
    let urgencyColor = '#16a34a';
    let dynamicAssessment = '';
    let criticalActions: string[] = [];

    const symptoms = selectedSymptoms;

    if (selectedAnimal.id === 'cattle') {
      if (symptoms.includes('bleeding')) {
        urgency = 'CRITICAL: ANTHRAX SUSPECT - BIOLOGICAL HAZARD';
        urgencyColor = '#7f1d1d';
        dynamicAssessment =
          'DANGER: Symptoms align with Anthrax (*Bacillus anthracis*). This is a highly dangerous, zoonotic pathogen that can transmit to humans rapidly through contact or inhalation.';
        criticalActions = [
          'DO NOT OPEN THE CARCASS OR INJECT THE ANIMAL. Exposure to air forces the bacteria to form highly resilient spores.',
          'Immediately seal off the area. Prevent any human or animal contact with the fluid discharges.',
          'Contact state veterinary authorities immediately for emergency vaccination and containment protocols.',
          'Burn or deeply bury any contaminated bedding or soil using personal protective equipment (PPE).',
        ];
      } else if (symptoms.includes('blisters') || symptoms.includes('saliva')) {
        urgency = 'CRITICAL: HIGH CONTAGION RISK (FMD)';
        urgencyColor = '#dc2626';
        dynamicAssessment =
          'High clinical match with Foot-and-Mouth Disease (FMD) viral profiles. Highly contagious across cloven-hoofed animals via aerosols and shared tools.';
        criticalActions = [
          'Quarantine this animal instantly in an isolated pen at least 50 meters away from all healthy stock.',
          'Sanitize all shared water troughs and equipment with a 4% Sodium Carbonate (washing soda) solution.',
          'Apply a 1% potassium permanganate or mild antiseptic wash to the mouth and hoof lesions.',
          'Completely restrict personnel entry into the isolation zone without dedicated boots and clothes.',
        ];
      } else if (symptoms.includes('skin_nodules')) {
        urgency = 'CRITICAL: VECTOR-BORNE OUTBREAK (LSD)';
        urgencyColor = '#dc2626';
        dynamicAssessment =
          'Symptoms suggest Lumpy Skin Disease (LSD), a capripoxvirus spread rapidly by biting flies, mosquitoes, and ticks.';
        criticalActions = [
          'Isolate infected animals immediately to stop fly-to-animal cross-transmission chains.',
          'Deploy livestock-safe insecticidal pour-ons or fly repellents over your entire herd immediately.',
          'Treat secondary skin infections on burst nodules with antiseptic sprays and keep environments dry.',
          'Report the case to clear the zone for local ring-vaccination operations.',
        ];
      } else if (symptoms.includes('abortion') || symptoms.includes('milk')) {
        urgency = 'MODERATE: REPRODUCTIVE / SYSTEMIC PROTOCOL';
        urgencyColor = '#eab308';
        dynamicAssessment =
          'Suspected Brucellosis or Severe Bacterial Mastitis complex. Brucellosis carries zoonotic risks through raw milk handling.';
        criticalActions = [
          'Wear heavy rubber gloves when handling aborted materials or cleaning the calving area.',
          'Discard and burn affected fetal tissues or contaminated placenta sheets safely.',
          'Do not consume or distribute raw unpasteurized milk from this animal under any circumstances.',
          'Isolate the cow from the milking line and screen remaining animals via Milk Ring Test.',
        ];
      } else {
        urgency = 'MODERATE: GENERAL MONITORING';
        urgencyColor = '#eab308';
        dynamicAssessment =
          'Indicative of early-stage systemic inflammation, acute digestive ruminal stasis, or heavy internal parasitic load.';
        criticalActions = [
          'Isolate the animal to monitor its daily feed intake and true core rectal temperature changes.',
          'Provide unrestricted clean drinking water treated with balanced electrolyte powders.',
          'Verify your farm deworming schedule logs and check for feed contamination or mold.',
        ];
      }
    } else if (selectedAnimal.id === 'goat') {
      if (symptoms.includes('rapid_death')) {
        urgency = 'CRITICAL: HIGH FATALITY RISK';
        urgencyColor = '#dc2626';
        dynamicAssessment =
          'Suspected Acute Enterotoxemia (Pulpy Kidney disease) or Peracute Anthrax variant. Common after sudden dietary shifts or lush pasture access.';
        criticalActions = [
          'Immediately halt all grain/concentrate allocations for the remaining healthy herd.',
          'Isolate the surviving cohort onto a dry, straw-only fiber holding diet temporarily.',
          'Ensure the rest of the herd receives emergency booster vaccinations against Enterotoxemia clostridial strains.',
          'Safely dispose of carcasses via deep burial over 2 meters deep with lime dust caps.',
        ];
      } else if (
        symptoms.includes('cough') ||
        symptoms.includes('nasal_crust') ||
        symptoms.includes('diarrhea')
      ) {
        urgency = 'CRITICAL: PPR OUTBREAK WARNING';
        urgencyColor = '#dc2626';
        dynamicAssessment =
          'Strong indicator of Peste des Petits Ruminants (PPR / Goat Plague). Spreads rapidly through respiratory droplets and feces with extreme mortality.';
        criticalActions = [
          'Enforce strict immediate quarantine protocol away from all other sheep and goats.',
          'Gently clean encrusted eyes and nostrils using warm water compresses saturated with saline.',
          'Administer immediate oral rehydration fluids to counteract aggressive intestinal moisture loss.',
          'Restrict all herd migrations or grazing pathways out of your primary farm boundaries.',
        ];
      } else {
        urgency = 'MODERATE: PARASITIC / JOINT EMERGENCY';
        urgencyColor = '#eab308';
        dynamicAssessment =
          'Likely heavy internal GI helminth infestation (such as Barber pole worm causing anemia) or infectious footrot bacteria.';
        criticalActions = [
          'Inspect the inner lower eyelid for color. If pale white, prioritize immediate targeted anthelmintic treatment.',
          'Trim hooves carefully and run the animal through a 10% zinc sulfate footbath solution.',
          'Move the flock away from waterlogged pastures onto hard, elevated dry ground.',
        ];
      }
    } else {
      if (
        symptoms.includes('mortality') ||
        symptoms.includes('neurological') ||
        symptoms.includes('comb')
      ) {
        urgency = 'EMERGENCY: EXTREME CONTAGION ALARM (AI / ND)';
        urgencyColor = '#991b1b';
        dynamicAssessment =
          'High probability match with Highly Pathogenic Avian Influenza (HPAI) or Velogenic Newcastle Disease. Rapid systemic breakdown across entire houses.';
        criticalActions = [
          'Institute an absolute quarantine lockdown on the affected house module layout.',
          'Erect strict biosecurity footbaths containing broad-spectrum phenolic disinfectants at all access doors.',
          'Bag and safely incinerate all dead birds immediately. Do not expose carcasses to wild birds or scavengers.',
          'Immediately notify your district veterinary department or agricultural extension team.',
        ];
      } else if (symptoms.includes('breathing') || symptoms.includes('swelling')) {
        urgency = 'CRITICAL: RESPIRATORY DISEASE COMPLEX';
        urgencyColor = '#dc2626';
        dynamicAssessment =
          'Signs align with Infectious Coryza, Mycoplasmosis (CRD), or Infectious Laryngotracheitis (ILT) pathways.';
        criticalActions = [
          'Optimize air exchange values instantly by clearing obstructions in coop wall ventilation vents.',
          'Sanitize the plumbing water lines directly using stable chlorine dioxide or water sanitation tablets.',
          'Provide high-potency Vitamin A, D3, and E supplements to the primary drinking headers.',
          'Separate birds exhibiting prominent facial swelling into individual recovery cages.',
        ];
      } else {
        urgency = 'MODERATE: NUTRITIONAL / LAYER STRESS';
        urgencyColor = '#eab308';
        dynamicAssessment =
          'Indicates heat exhaustion, calcium-to-phosphorus feed ratio deficits, or severe environmental stress fields.';
        criticalActions = [
          'Run coop cooling fans constantly and introduce cold water flushing routines into the nipple lines.',
          'Fortify layer rations with additional dicalcium phosphate or oyster shell grit additives.',
          'Maintain stable, undisturbed lighting periods to steady metabolic layer cycles.',
        ];
      }
    }

    setTimeout(() => {
      setActiveAdvisory({
        animalName: selectedAnimal.name,
        urgency,
        urgencyColor,
        dynamicAssessment,
        criticalActions,
      });
      setProcessing(false);
    }, 400);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backBtn}>
          <ChevronLeft color="#1e293b" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Clinical Livestock Triage</Text>
      </View>

      {/* ── KEY FIX: ScrollView with explicit style={{ flex: 1 }} ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {!activeAdvisory ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Health Care Screener</Text>
            <Text style={styles.cardSubtitle}>
              Select your livestock class and check all observed clinical signs to compute an
              actionable containment and first-aid protocol.
            </Text>

            {/* Step 1 */}
            <Text style={styles.stepLabel}>1. Select Livestock Class</Text>
            <View style={styles.animalRow}>
              {ANIMAL_TYPES.map(animal => {
                const isSelected = selectedAnimal.id === animal.id;
                return (
                  <TouchableOpacity
                    key={animal.id}
                    onPress={() => handleAnimalChange(animal)}
                    style={[
                      styles.animalBtn,
                      isSelected ? styles.animalBtnSelected : styles.animalBtnDefault,
                    ]}
                  >
                    <Text style={styles.animalIcon}>{animal.icon}</Text>
                    <Text
                      style={[
                        styles.animalLabel,
                        { color: isSelected ? '#065f46' : '#6b7280' },
                      ]}
                    >
                      {animal.id.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Step 2 */}
            <Text style={styles.stepLabel}>2. Check Observed Symptoms</Text>
            <View style={styles.symptomList}>
              {SYMPTOM_MATRIX[selectedAnimal.id].map(symptom => {
                const isChecked = selectedSymptoms.includes(symptom.id);
                return (
                  <TouchableOpacity
                    key={symptom.id}
                    onPress={() => toggleSymptom(symptom.id)}
                    style={[
                      styles.symptomRow,
                      isChecked ? styles.symptomRowChecked : styles.symptomRowDefault,
                    ]}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        isChecked ? styles.checkboxChecked : styles.checkboxDefault,
                      ]}
                    >
                      {isChecked && <Check color="white" size={12} strokeWidth={4} />}
                    </View>
                    <Text
                      style={[
                        styles.symptomLabel,
                        { color: isChecked ? '#7f1d1d' : '#374151', fontWeight: isChecked ? '600' : '400' },
                      ]}
                    >
                      {symptom.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Submit */}
            <TouchableOpacity
              onPress={computeTriageReport}
              disabled={processing || selectedSymptoms.length === 0}
              style={[
                styles.submitBtn,
                { backgroundColor: selectedSymptoms.length === 0 ? '#e2e8f0' : '#0f172a' },
              ]}
            >
              {processing ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Activity color={selectedSymptoms.length === 0 ? '#94a3b8' : 'white'} size={18} />
                  <Text
                    style={[
                      styles.submitBtnText,
                      { color: selectedSymptoms.length === 0 ? '#94a3b8' : 'white' },
                    ]}
                  >
                    Analyze Health Architecture
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            {/* Urgency Shield */}
            <View style={styles.urgencyCard}>
              <View
                style={[
                  styles.urgencyIconCircle,
                  { backgroundColor: activeAdvisory.urgencyColor + '18' },
                ]}
              >
                <AlertTriangle color={activeAdvisory.urgencyColor} size={26} />
              </View>
              <Text style={styles.urgencySubLabel}>Triage Evaluation</Text>
              <Text style={[styles.urgencyText, { color: activeAdvisory.urgencyColor }]}>
                {activeAdvisory.urgency}
              </Text>
            </View>

            {/* Assessment */}
            <View style={styles.assessCard}>
              <View style={styles.assessHeader}>
                <ShieldAlert color="#475569" size={20} />
                <Text style={styles.assessTitle}>Pathology Assessment</Text>
              </View>
              <Text style={styles.assessBody}>{activeAdvisory.dynamicAssessment}</Text>
            </View>

            {/* Action Steps */}
            <View style={styles.actionsCard}>
              <View style={styles.assessHeader}>
                <PlusCircle color="#e11d48" size={20} />
                <Text style={styles.assessTitle}>Immediate Bio-Stabilization Protocol</Text>
              </View>

              {activeAdvisory.criticalActions.map((action: string, i: number) => (
                <View key={i} style={styles.actionRow}>
                  <View style={styles.actionNumBadge}>
                    <Text style={styles.actionNum}>{i + 1}</Text>
                  </View>
                  <Text style={styles.actionText}>{action}</Text>
                </View>
              ))}

              <Text style={styles.disclaimer}>
                CRITICAL WARNING: This output is a baseline field bio-security containment guide.
                It does not replace empirical laboratory diagnostics. Summon field veterinarians
                instantly.
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => setActiveAdvisory(null)}
              style={styles.resetBtn}
            >
              <Text style={styles.resetBtnText}>Run New Asset Diagnostic</Text>
            </TouchableOpacity>

            {/* Bottom breathing room */}
            <View style={{ height: 40 }} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 12 : 48,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  backBtn: {
    padding: 8,
    marginLeft: -8,
    marginRight: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginLeft: 4,
  },

  // ── KEY FIX ──
  scroll: {
    flex: 1,           // fills all remaining space after header
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 60, // breathing room at the bottom
  },

  card: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 32,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 20,
    lineHeight: 18,
  },
  stepLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#374151',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
  },

  animalRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  animalBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  animalBtnSelected: {
    backgroundColor: '#ecfdf5',
    borderColor: '#10b981',
  },
  animalBtnDefault: {
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
  },
  animalIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  animalLabel: {
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.5,
  },

  symptomList: {
    marginBottom: 24,
  },
  symptomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  symptomRowChecked: {
    backgroundColor: '#fff1f2',
    borderColor: '#fecdd3',
  },
  symptomRowDefault: {
    backgroundColor: '#f8fafc',
    borderColor: '#f1f5f9',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: '#dc2626',
    borderColor: '#dc2626',
  },
  checkboxDefault: {
    backgroundColor: 'white',
    borderColor: '#d1d5db',
  },
  symptomLabel: {
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },

  submitBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  submitBtnText: {
    fontWeight: '700',
    fontSize: 15,
    marginLeft: 6,
  },

  urgencyCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 14,
  },
  urgencyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  urgencySubLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  urgencyText: {
    fontWeight: '900',
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
    paddingHorizontal: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  assessCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 12,
  },
  assessHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  assessTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
    marginLeft: 8,
  },
  assessBody: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 20,
  },

  actionsCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 16,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  actionNumBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#fff1f2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 1,
  },
  actionNum: {
    fontSize: 10,
    fontWeight: '800',
    color: '#be123c',
  },
  actionText: {
    fontSize: 12,
    color: '#475569',
    flex: 1,
    lineHeight: 18,
  },
  disclaimer: {
    fontSize: 10,
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    lineHeight: 15,
    fontWeight: '500',
  },

  resetBtn: {
    backgroundColor: '#e2e8f0',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  resetBtnText: {
    fontWeight: '700',
    color: '#374151',
    fontSize: 14,
  },
});