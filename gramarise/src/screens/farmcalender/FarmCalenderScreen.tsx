import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { ChevronLeft, Sprout, FastForward, Leaf, Plus, Trash2, PartyPopper } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';

export default function FarmCalendarScreen({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  
  // Single Form State for the whole crop cycle
  const [cropName, setCropName] = useState('');
  const [sowingDate, setSowingDate] = useState(new Date().toISOString().split('T')[0]);
  const [fertilizerDate, setFertilizerDate] = useState('');
  const [harvestDate, setHarvestDate] = useState('');

  useEffect(() => { fetchEvents(); }, []);

  const fetchEvents = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase.from('farm_calendar').select('*').eq('user_id', user.id).order('activity_date', { ascending: true });
      setEvents(data || []);
    }
    setLoading(false);
  };

  const handleSaveCropCycle = async () => {
    if (!cropName || !sowingDate || !harvestDate) {
      return Alert.alert('Error', 'Please fill in Crop Name, Sowing, and Harvest dates.');
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      // We create an array of tasks to insert all at once
      const cropCycle = [
        { user_id: user?.id, crop_name: cropName, activity_type: 'Sowing', activity_date: sowingDate },
        { user_id: user?.id, crop_name: cropName, activity_type: 'Harvest', activity_date: harvestDate }
      ];

      if (fertilizerDate) {
        cropCycle.push({ user_id: user?.id, crop_name: cropName, activity_type: 'Fertilizer', activity_date: fertilizerDate });
      }

      const { error } = await supabase.from('farm_calendar').insert(cropCycle);

      if (!error) {
        setCropName(''); setFertilizerDate(''); setHarvestDate('');
        setShowAdd(false);
        fetchEvents();
        Alert.alert('Plan Saved', `Great! Your ${cropName} cycle is now scheduled.`);
      }
    } catch (err) { console.log(err); }
  };

  const deleteEvent = async (id: string) => {
    await supabase.from('farm_calendar').delete().eq('id', id);
    fetchEvents();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      <View style={{ paddingTop: 48, paddingBottom: 16, paddingHorizontal: 24, backgroundColor: 'white', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#f3f4f6' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => navigation.goBack()}><ChevronLeft color="#1f2937" size={24} /></TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: 'bold', marginLeft: 8 }}>Crop Planner</Text>
        </View>
        <TouchableOpacity onPress={() => setShowAdd(!showAdd)} style={{ backgroundColor: '#16a34a', padding: 8, borderRadius: 99 }}><Plus color="white" size={20} /></TouchableOpacity>
      </View>

      <ScrollView style={{ flex: 1, paddingHorizontal: 24, paddingTop: 16 }}>
        {showAdd && (
          <View style={{ backgroundColor: 'white', padding: 20, borderRadius: 20, marginBottom: 24, borderWidth: 1, borderColor: '#e5e7eb' }}>
            <Text style={{ fontWeight: 'bold', marginBottom: 12, fontSize: 16 }}>Plan Your Crop Cycle</Text>
            
            <TextInput placeholder="Crop Name (e.g. Paddy)" value={cropName} onChangeText={setCropName} style={styles.input} />
            
            <Text style={styles.label}>Sowing Date</Text>
            <TextInput placeholder="YYYY-MM-DD" value={sowingDate} onChangeText={setSowingDate} style={styles.input} />

            <Text style={styles.label}>Fertilizer Date (Optional)</Text>
            <TextInput placeholder="YYYY-MM-DD" value={fertilizerDate} onChangeText={setFertilizerDate} style={styles.input} />

            <Text style={styles.label}>Expected Harvest Date</Text>
            <TextInput placeholder="YYYY-MM-DD" value={harvestDate} onChangeText={setHarvestDate} style={styles.input} />

            <TouchableOpacity onPress={handleSaveCropCycle} style={{ backgroundColor: '#16a34a', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 10 }}>
              <Text style={{ color: 'white', fontWeight: 'bold' }}>Schedule Full Cycle</Text>
            </TouchableOpacity>
          </View>
        )}

        {loading ? <ActivityIndicator color="#16a34a" /> : (
          events.map((item) => {
            const isHarvested = item.activity_type === 'Harvest' && new Date(item.activity_date) <= new Date();
            
            return (
              <View key={item.id} style={[styles.card, isHarvested && { borderColor: '#16a34a', borderWidth: 2, backgroundColor: '#f0fdf4' }]}>
                <View style={[styles.iconBox, { backgroundColor: isHarvested ? '#16a34a' : '#f3f4f6' }]}>
                  {isHarvested ? <PartyPopper color="white" size={24} /> : <Sprout color="#16a34a" size={24} />}
                </View>
                
                <View style={{ flex: 1 }}>
                  {isHarvested ? (
                    <View>
                      <Text style={{ color: '#16a34a', fontWeight: 'bold' }}>COMPLETED 🎉</Text>
                      <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Success! Your {item.crop_name} is ready!</Text>
                      <Text style={{ color: '#15803d', fontSize: 13, marginTop: 4, fontStyle: 'italic' }}>
                        "Farmer, your hard work paid off! Amazing growth observed. You are truly the backbone of our land!"
                      </Text>
                    </View>
                  ) : (
                    <View>
                      <Text style={{ color: '#6b7280', fontSize: 12, fontWeight: 'bold' }}>{item.activity_type.toUpperCase()}</Text>
                      <Text style={{ fontSize: 18, fontWeight: 'bold' }}>{item.crop_name}</Text>
                      <Text style={{ color: '#6b7280' }}>📅 {item.activity_date}</Text>
                    </View>
                  )}
                </View>

                <TouchableOpacity onPress={() => deleteEvent(item.id)} style={{ padding: 5 }}>
                  <Trash2 color="#f87171" size={18} />
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = {
  input: { backgroundColor: '#f9fafb', padding: 12, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: '#e5e7eb' },
  label: { fontWeight: 'bold' as 'bold', marginBottom: 5, fontSize: 12, color: '#4b5563' },
  card: { flexDirection: 'row' as 'row', alignItems: 'center' as 'center', marginBottom: 16, backgroundColor: 'white', padding: 16, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  iconBox: { padding: 12, borderRadius: 12, marginRight: 16 }
};