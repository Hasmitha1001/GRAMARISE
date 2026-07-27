import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
  StyleSheet,
} from 'react-native';
import {
  ChevronLeft,
  ChevronRight,
  Phone,
  AlertTriangle,
  HeartPulse,
  UserPlus,
  Trash2,
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../../lib/supabase';

const FIRST_AID = [
  {
    title: 'Snake Bite 🐍',
    steps: [
      'Keep the person calm and still. Movement can cause venom to travel faster.',
      'Remove any tight clothing or jewelry near the bite before swelling starts.',
      'Position the bitten limb at or below heart level if possible.',
      'Clean the wound with soap and water. Cover it with a clean, dry dressing.',
      'NEVER attempt to suck out the venom or apply a tourniquet/ice.',
    ],
  },
  {
    title: 'Heat Stroke 🥵',
    steps: [
      'Move the person to a cool, shaded area immediately.',
      'Cool them down rapidly: spray with cool water, fan them, or apply wet sheets.',
      'Place ice packs or cool wet cloths on their neck, armpits, and groin.',
      'If conscious, give them cool water to drink slowly.',
      'Call emergency services (108) immediately as heat stroke is life-threatening.',
    ],
  },
  {
    title: 'Burns 🔥',
    steps: [
      'Cool the burn immediately under cool, running water for at least 10 minutes.',
      'Remove any clothing or jewelry in the area unless stuck to the skin.',
      'Cover the burn loosely with sterile non-stick bandage or clean plastic wrap.',
      'Do NOT pop blisters or apply oil, butter, or toothpaste to the burn.',
    ],
  },
  {
    title: 'Fractures 🦴',
    steps: [
      'Do NOT attempt to align the bone or move the injured area.',
      'Control any bleeding by applying pressure with a clean cloth.',
      'Immobilize the area using a splint (cardboard, wood, folded magazines).',
      'Apply an ice pack wrapped in a cloth to reduce swelling.',
    ],
  },
  {
    title: 'Pesticide Poisoning 🧪',
    steps: [
      'Remove the person from the pesticide source immediately. Avoid breathing fumes.',
      'If on skin or eyes, flush with clean water for at least 15-20 minutes.',
      'If swallowed and person is conscious, rinse mouth. Do NOT induce vomiting unless instructed.',
      'Keep the chemical container/label to show medical staff.',
      'Call 108 or get to the nearest hospital immediately.',
    ],
  },
  {
    title: 'Animal Attack / Dog Bite 🐕',
    steps: [
      'Wash the bite area thoroughly with soap and running water for 10-15 minutes.',
      'Apply a sterile bandage or clean cloth. Press gently if bleeding.',
      'Consult a doctor immediately to receive rabies and tetanus vaccinations.',
    ],
  },
  {
    title: 'Electrocution ⚡',
    steps: [
      'Do NOT touch the person if they are still in contact with the electrical current.',
      'Turn off the source of electricity (switch off main fuse/breaker) immediately.',
      'Use a dry, non-conductive object (wooden stick, plastic broom) to separate the person from the wire.',
      'Check breathing and pulse. Begin CPR if necessary once they are safe from the current.',
    ],
  },
  {
    title: 'Cuts & Severe Bleeding 🩸',
    steps: [
      'Apply direct pressure to the wound with a clean cloth or sterile bandage.',
      'Elevate the injured limb above heart level to slow down blood loss.',
      'Do NOT remove the cloth if soaked; add another clean cloth on top and keep pressing.',
      'Wrap securely with a bandage. Seek medical help if bleeding does not stop.',
    ],
  },
  {
    title: 'Scorpion Sting 🦂',
    steps: [
      'Wash the sting site immediately with soap and clean water.',
      'Apply a cold compress or ice pack wrapped in a cloth to reduce pain and swelling (10 mins on, 10 mins off).',
      'Keep the affected limb elevated if possible.',
      'Do NOT cut or suck the sting site. Do NOT apply tight tourniquets.',
      'Monitor for severe symptoms: muscle twitching, sweating, blurry vision, difficulty swallowing, or breathing issues. If these occur, seek medical help immediately.',
    ],
  },
  {
    title: 'Lightning Strike in Field ⚡🌧️',
    steps: [
      'If outdoors during a storm, seek shelter immediately in a fully enclosed building or metal-topped vehicle.',
      'If no shelter is available, avoid tall trees, towers, utility poles, and open fields.',
      'Get away from water bodies, tractors, metal fences, and farm equipment.',
      'Do NOT lie flat on the ground. Adopt the "lightning crouch": squat low with head tucked, ears covered, and only feet touching the ground to minimize contact surface.',
      'If someone is struck, they do NOT carry an electrical charge. Check breathing and start CPR immediately if needed.',
    ],
  },
  {
    title: 'Eye Injury / Dust & Chemical Splash 👁️🌾',
    steps: [
      'Do NOT rub the eye; this can scratch the cornea or embed debris deeper.',
      'For chemical splashes (fertilizers, pesticides), flush the eye immediately with clean, lukewarm water or saline for 15-20 minutes, keeping the eye open.',
      'For foreign objects (husk, dust), try blinking rapidly to let tears wash it out. If it remains, flush gently with water.',
      'If an object is embedded in the eye, do NOT try to remove it. Cover the eye with a small paper cup or shield and seek immediate medical help.',
    ],
  },
  {
    title: 'Farm Machinery Injury 🚜⚙️',
    steps: [
      'Shut off the machinery engine immediately to prevent further injury or danger to rescuers.',
      'Apply firm, direct pressure on the bleeding wound using a clean cloth or sterile dressing.',
      'If a limb is crushed or trapped, do NOT try to pull it out forcefully until the machine is secured and power is disabled.',
      'Elevate the injured limb above the level of the heart if possible.',
      'Keep the victim warm and calm to prevent shock. Call emergency services (108) immediately.',
    ],
  },
  {
    title: 'Dehydration & Heat Cramps 💧☀️',
    steps: [
      'Stop all physical activity and rest in a cool, shaded area.',
      'Drink small, frequent sips of cool water, ORS (Oral Rehydration Salts), coconut water, or buttermilk.',
      'Gently stretch and massage cramped muscles to relieve pain.',
      'Apply a cool damp cloth to the forehead and body to lower core temperature.',
      'Avoid coffee, tea, or carbonated beverages as they worsen dehydration.',
    ],
  },
  {
    title: 'Choking / Heimlich Maneuver 🗣️❌',
    steps: [
      'Ask the person, "Are you choking?" If they can speak, cough, or breathe, do not interfere; encourage them to keep coughing.',
      'If they cannot speak or make sound, perform the Heimlich Maneuver: stand behind the person.',
      'Wrap your arms around their waist. Make a fist with one hand and place the thumb side slightly above the navel.',
      'Grasp your fist with your other hand and press into their abdomen with quick, upward thrusts.',
      'Repeat thrusts until the object is expelled or the person becomes unconscious (if they lose consciousness, begin CPR).',
    ],
  },
];

export default function EmergencyScreen({ navigation }: any) {
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contacts, setContacts] = useState<{ id?: string; name: string; phone: string }[]>([]);
  const [activeGuide, setActiveGuide] = useState<any | null>(null);

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('emergency_contacts')
          .select('*')
          .eq('user_id', user.id);
        if (!error && data) {
          const mapped = data.map((c: any) => ({ id: c.id, name: c.contact_name, phone: c.phone }));
          setContacts(mapped);
          await AsyncStorage.setItem('emergency_contacts', JSON.stringify(mapped));
          return;
        }
      }
    } catch (e) {
      console.log('Supabase emergency fetch failed, trying local storage', e);
    }
    const saved = await AsyncStorage.getItem('emergency_contacts');
    if (saved) setContacts(JSON.parse(saved));
  };

  const handleAddContact = async () => {
    if (!contactName || !contactPhone) {
      Alert.alert('Error', 'Please enter both name and number');
      return;
    }
    const cleanPhone = contactPhone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      Alert.alert('Invalid Number', 'Please enter a valid 10-digit mobile number.');
      return;
    }
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('emergency_contacts')
          .insert({ user_id: user.id, contact_name: contactName, phone: cleanPhone })
          .select()
          .single();
        if (error) {
          Alert.alert('Sync Error', `Could not save contact to database: ${error.message}`);
          return;
        }
        if (data) {
          const newContact = { id: data.id, name: data.contact_name, phone: data.phone };
          const updated = [...contacts, newContact];
          setContacts(updated);
          await AsyncStorage.setItem('emergency_contacts', JSON.stringify(updated));
          setContactName('');
          setContactPhone('');
          return;
        }
      }
    } catch (e: any) {
      console.log('Supabase save failed, doing offline mode', e);
    }
    const newContact = { name: contactName, phone: cleanPhone };
    const updated = [...contacts, newContact];
    setContacts(updated);
    await AsyncStorage.setItem('emergency_contacts', JSON.stringify(updated));
    setContactName('');
    setContactPhone('');
  };

  const handleDeleteContact = async (index: number) => {
    const contactToDelete = contacts[index];
    if (contactToDelete.id) {
      try {
        const { error } = await supabase.from('emergency_contacts').delete().eq('id', contactToDelete.id);
        if (error) {
          Alert.alert('Delete Error', `Could not delete from database: ${error.message}`);
          return;
        }
      } catch (e) {
        console.log('Delete sync failed', e);
      }
    }
    const updated = contacts.filter((_, i) => i !== index);
    setContacts(updated);
    await AsyncStorage.setItem('emergency_contacts', JSON.stringify(updated));
  };

  const handleCall = (name: string, num: string) => {
    Alert.alert(
      'Emergency Contact',
      `Please dial the following number:\n\n👤 ${name}\n📞 ${num}\n\n(No direct calling permission, please dial manually)`,
      [{ text: 'OK' }],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft color="#1f2937" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Emergency Hub</Text>
      </View>

      {/* ── KEY FIX: single ScrollView with flex:1 wrapping everything ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Quick Dial */}
        <Text style={styles.sectionLabel}>Quick Emergency Dial</Text>
        <View style={styles.dialGrid}>
          {[
            { label: 'Ambulance', num: '108', color: '#ef4444', Icon: HeartPulse, numColor: '#ef4444' },
            { label: 'Police', num: '100', color: '#3b82f6', Icon: Phone, numColor: '#3b82f6' },
            { label: 'Fire Dept', num: '101', color: '#ea580c', Icon: AlertTriangle, numColor: '#ea580c' },
            { label: 'Women Helpline', num: '1091', color: '#a855f7', Icon: Phone, numColor: '#a855f7' },
          ].map(({ label, num, color, Icon, numColor }) => (
            <TouchableOpacity
              key={label}
              onPress={() => handleCall(label, num)}
              style={styles.dialCard}
            >
              <Icon color={color} size={24} />
              <Text style={styles.dialLabel}>{label}</Text>
              <Text style={[styles.dialNum, { color: numColor }]}>{num}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* SOS Contacts */}
        <Text style={styles.sectionLabel}>Manage SOS Contacts</Text>
        <View style={styles.card}>
          <View style={styles.inputRow}>
            <TextInput
              placeholder="Contact Name"
              value={contactName}
              onChangeText={setContactName}
              style={[styles.input, { marginRight: 8 }]}
              placeholderTextColor="#9ca3af"
            />
            <TextInput
              placeholder="Phone Number"
              value={contactPhone}
              onChangeText={setContactPhone}
              keyboardType="phone-pad"
              style={styles.input}
              placeholderTextColor="#9ca3af"
            />
          </View>

          <TouchableOpacity onPress={handleAddContact} style={styles.addBtn}>
            <UserPlus color="white" size={18} />
            <Text style={styles.addBtnText}>Add Contact</Text>
          </TouchableOpacity>

          {contacts.map((c, idx) => (
            <View key={idx} style={styles.contactRow}>
              <View>
                <Text style={styles.contactName}>{c.name}</Text>
                <Text style={styles.contactPhone}>{c.phone}</Text>
              </View>
              <TouchableOpacity onPress={() => handleDeleteContact(idx)} style={styles.deleteBtn}>
                <Trash2 color="#ef4444" size={18} />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* First Aid Guide */}
        <Text style={styles.sectionLabel}>Offline First Aid Guide</Text>
        {!activeGuide ? (
          <View style={{ marginBottom: 20 }}>
            {FIRST_AID.map((item, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => setActiveGuide(item)}
                style={styles.guideRow}
              >
                <Text style={styles.guideRowTitle}>{item.title}</Text>
                <ChevronRight color="#9ca3af" size={20} />
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={[styles.card, { marginBottom: 20 }]}>
            <Text style={styles.guideDetailTitle}>{activeGuide.title}</Text>
            {activeGuide.steps.map((step: string, idx: number) => (
              <View key={idx} style={styles.guideStep}>
                <Text style={styles.guideStepNum}>{idx + 1}.</Text>
                <Text style={styles.guideStepText}>{step}</Text>
              </View>
            ))}
            <TouchableOpacity onPress={() => setActiveGuide(null)} style={styles.backGuideBtn}>
              <Text style={styles.backGuideBtnText}>Back to Guides</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 20 }} />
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
    zIndex: 10,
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

  dialGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  dialCard: {
    width: '48%',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
    marginBottom: 14,
  },
  dialLabel: { fontWeight: '700', color: '#374151', marginTop: 10, fontSize: 14, textAlign: 'center' },
  dialNum: { fontWeight: '800', marginTop: 4, fontSize: 13 },

  card: {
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
  inputRow: { flexDirection: 'row', marginBottom: 12 },
  input: {
    flex: 1,
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1f2937',
  },
  addBtn: {
    backgroundColor: '#16a34a',
    paddingVertical: 13,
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
  addBtnText: { color: 'white', fontWeight: '700', fontSize: 14, marginLeft: 6 },
  contactRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f9fafb',
    paddingTop: 12,
  },
  contactName: { fontWeight: '700', color: '#1f2937', fontSize: 14 },
  contactPhone: { color: '#6b7280', fontSize: 13, marginTop: 2 },
  deleteBtn: { padding: 8 },

  guideRow: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 3,
    elevation: 1,
  },
  guideRowTitle: { fontWeight: '700', color: '#374151', fontSize: 15 },

  guideDetailTitle: { fontSize: 20, fontWeight: '800', color: '#1f2937', marginBottom: 16 },
  guideStep: { flexDirection: 'row', marginBottom: 12 },
  guideStepNum: { fontWeight: '800', color: '#16a34a', marginRight: 8, fontSize: 14 },
  guideStepText: { color: '#4b5563', flex: 1, lineHeight: 21, fontSize: 13 },
  backGuideBtn: {
    backgroundColor: '#f3f4f6',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  backGuideBtnText: { fontWeight: '700', color: '#374151', fontSize: 14 },
});