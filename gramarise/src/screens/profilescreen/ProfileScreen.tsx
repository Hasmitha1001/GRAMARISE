import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  SafeAreaView, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  StyleSheet, 
  Switch, 
  ActivityIndicator, 
  Alert, 
  TextInput, 
  Modal, 
  Linking,
  Dimensions,
  Platform
} from 'react-native';
import { 
  User, 
  Mail, 
  Phone, 
  ShoppingBag, 
  Trophy, 
  BookOpen, 
  Bookmark, 
  Settings, 
  ChevronRight, 
  Camera, 
  Edit3, 
  Calendar, 
  MessageSquare,
  Lock,
  Play,
  CheckCircle,
  Tag,
  Briefcase,
  TrendingUp,
  X,
  Globe,
  MapPin,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  Shield,
  HelpCircle,
  FileText,
  Info,
  LogOut,
  Bell,
  AlertTriangle,
  Heart,
  Star,
  ExternalLink,
  Trash2,
  Key,
  Smartphone
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../../lib/supabase';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import { decode } from 'base64-arraybuffer';
import { useBookmarksStore } from '../../store/useBookmarksStore';
import { useLearningStore } from '../../store/useLearningStore';

const PREMIUM_COURSES = [
  { id: '1', title: 'Tailoring & Stitching Basics 🧵', category: 'Vocational Crafts', cost: 30, video_url: 'https://www.youtube.com/watch?v=E7Cru5zVRHk' },
  { id: '3', title: 'Eyebrow Threading & Salon Basics 💈', category: 'Beauty & Wellness', cost: 30, video_url: 'https://www.youtube.com/watch?v=RXMyCbGQMdA' },
  { id: '7', title: 'Drip Irrigation Installation 💧', category: 'Agriculture', cost: 30, video_url: 'https://www.youtube.com/watch?v=m7-s3yXyAFQ' },
  { id: '10', title: 'Natural Soap Making Business 🧼', category: 'Cottage Industry', cost: 30, video_url: 'https://www.youtube.com/watch?v=_yrmFfdp3Lo' },
  { id: '13', title: 'Honey Bee Apiculture Guide 🐝', category: 'Agriculture', cost: 30, video_url: 'https://www.youtube.com/watch?v=YYf-9hq7ejU' },
  { id: '17', title: 'Modern Dairy Farming Setup 🐄', category: 'Agriculture', cost: 30, video_url: 'https://www.youtube.com/watch?v=vrvPaMs1K6M' }
];

export default function ProfileScreen({ navigation }: any) {
  const { savedJobs, savedProducts, loadBookmarks, toggleJobBookmark, toggleProductBookmark } = useBookmarksStore();
  const { unlockedCourseIds, loadUnlockedCourses, unlockCourse, isCourseUnlocked } = useLearningStore();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [stats, setStats] = useState({ harvests: 0, listings: 0, profit: 0, points: 0, community: 0 });

  // Dark mode has been removed from this screen. isDarkMode is permanently
  // false and kept only because the styling conditionals below reference it.
  const isDarkMode = false;
  const [accentColor, setAccentColor] = useState('#16a34a');

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [rewardsModalVisible, setRewardsModalVisible] = useState(false);
  const [privacyModalVisible, setPrivacyModalVisible] = useState(false);
  const [termsModalVisible, setTermsModalVisible] = useState(false);
  const [helpModalVisible, setHelpModalVisible] = useState(false);
  const [aboutModalVisible, setAboutModalVisible] = useState(false);
  const [communityGuidelinesModalVisible, setCommunityGuidelinesModalVisible] = useState(false);

  // Account & Security edit modals
  const [editPhoneModalVisible, setEditPhoneModalVisible] = useState(false);
  const [editEmailModalVisible, setEditEmailModalVisible] = useState(false);
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [accountSaving, setAccountSaving] = useState(false);

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [marketplaceAlerts, setMarketplaceAlerts] = useState(true);
  const [weatherAlerts, setWeatherAlerts] = useState(true);
  const [communityAlerts, setCommunityAlerts] = useState(false);

  const [historyExpanded, setHistoryExpanded] = useState(true);
  const [savedExpanded, setSavedExpanded] = useState(true);
  const [accountExpanded, setAccountExpanded] = useState(false);
  const [notifExpanded, setNotifExpanded] = useState(false);
  const [helpExpanded, setHelpExpanded] = useState(false);
  const [legalExpanded, setLegalExpanded] = useState(false);
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [dangerExpanded, setDangerExpanded] = useState(false);

  const [historySection, setHistorySection] = useState<'harvests' | 'listings' | 'community'>('harvests');
  const [savedSection, setSavedSection] = useState<'products' | 'jobs'>('products');

  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    mobileNumber: '',
    village: '',
    district: '',
    state: '',
    language: ''
  });

  const [harvestsList, setHarvestsList] = useState<any[]>([]);
  const [postedJobsList, setPostedJobsList] = useState<any[]>([]);
  const [postedProductsList, setPostedProductsList] = useState<any[]>([]);
  const [communityPostsList, setCommunityPostsList] = useState<any[]>([]);

  useEffect(() => {
    fetchUserData();
    loadBookmarks();
    loadUnlockedCourses();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      setUserId(user.id);
      setEmail(user.email || '');

      const localAccent = await AsyncStorage.getItem('theme_accent');
      if (localAccent) setAccentColor(localAccent);

      const { data: profileData, error: profileErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      
      let finalProfile = profileData;

      if (profileErr && profileErr.code === 'PGRST116') {
        const { data: newProfile } = await supabase.from('profiles').insert({
          id: user.id,
          full_name: user.user_metadata?.full_name || 'Farmer',
          mobile_number: user.user_metadata?.mobile_number || '',
          village: user.user_metadata?.village || 'Unknown Village',
          district: user.user_metadata?.district || '',
          state: user.user_metadata?.state || '',
          preferred_language: user.user_metadata?.preferred_language || 'English',
          role: 'farmer'
        }).select().single();
        
        finalProfile = newProfile;
      }

      setProfile(finalProfile);
      if (finalProfile) {
        setFormData({
          fullName: finalProfile.full_name || '',
          username: finalProfile.username || '',
          mobileNumber: finalProfile.mobile_number || '',
          village: finalProfile.village || '',
          district: finalProfile.district || '',
          state: finalProfile.state || '',
          language: finalProfile.preferred_language || 'English'
        });
        if (finalProfile.accent_color) {
          setAccentColor(finalProfile.accent_color);
          await AsyncStorage.setItem('theme_accent', finalProfile.accent_color);
        }
      }

      const { data: harvests } = await supabase
        .from('farm_calendar')
        .select('*')
        .eq('user_id', user.id)
        .eq('activity_type', 'Harvest')
        .order('activity_date', { ascending: false });
      
      setHarvestsList(harvests || []);

      const { data: expenses } = await supabase
        .from('crop_expenses')
        .select('*')
        .eq('user_id', user.id);
      
      let totalProfit = 0;
      if (expenses) {
        totalProfit = expenses.reduce((sum, item) => {
          const cost = Number(item.seeds_cost || 0) + Number(item.fertilizer_cost || 0) + Number(item.machinery_cost || 0) + Number(item.other_cost || 0);
          return sum + (Number(item.earnings || 0) - cost);
        }, 0);
      }

      const { data: userJobs } = await supabase
        .from('marketplace_jobs')
        .select('*')
        .eq('posted_by', user.id);
      
      const { data: userProducts } = await supabase
        .from('marketplace_products')
        .select('*')
        .eq('seller_id', user.id);
      
      setPostedJobsList(userJobs || []);
      setPostedProductsList(userProducts || []);

      const { data: communityPosts } = await supabase
        .from('community_posts')
        .select('*')
        .eq('author_id', user.id)
        .order('created_at', { ascending: false });
      
      setCommunityPostsList(communityPosts || []);

      setStats({
        harvests: harvests?.length || 0,
        listings: (userJobs?.length || 0) + (userProducts?.length || 0),
        profit: Math.max(0, totalProfit),
        points: Math.floor(Math.max(0, totalProfit) / 10),
        community: communityPosts?.length || 0
      });

    } catch (error) {
      console.error("Profile Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // ─── EDIT PROFILE ─────────────────────────────────────────────────────────
  const handleUpdateProfile = async () => {
    try {
      setSaving(true);

      const uid = userId;
      if (!uid) {
        const { data: { user }, error: authErr } = await supabase.auth.getUser();
        if (authErr || !user) throw new Error('Could not verify your session. Please log in again.');
        setUserId(user.id);
      }

      const targetId = userId;

      const updatePayload = {
        full_name: formData.fullName.trim(),
        username: formData.username.replace('@', '').trim(),
        mobile_number: formData.mobileNumber.trim(),
        village: formData.village.trim(),
        district: formData.district.trim(),
        state: formData.state.trim(),
        preferred_language: formData.language.trim(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('profiles')
        .update(updatePayload)
        .eq('id', targetId)
        .select()
        .single();

      if (error) throw new Error(error.message || JSON.stringify(error));

      // Update local state immediately — reflected on screen right away
      setProfile((prev: any) => ({ ...prev, ...data }));
      // Also sync formData to newly saved values
      setFormData({
        fullName: data.full_name || '',
        username: data.username || '',
        mobileNumber: data.mobile_number || '',
        village: data.village || '',
        district: data.district || '',
        state: data.state || '',
        language: data.preferred_language || 'English'
      });

      Alert.alert('✅ Success', 'Profile details updated successfully!', [
        { text: 'OK', onPress: () => setEditModalVisible(false) }
      ]);
    } catch (e: any) {
      Alert.alert('Update Failed', e.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // ─── UPDATE PHONE NUMBER ──────────────────────────────────────────────────
  const handleUpdatePhone = async () => {
    if (!newPhone.trim() || newPhone.trim().length < 10) {
      Alert.alert('Invalid Number', 'Please enter a valid 10-digit mobile number.');
      return;
    }
    try {
      setAccountSaving(true);
      const uid = userId;
      if (!uid) throw new Error('Session not found. Please log in again.');

      const { data, error } = await supabase
        .from('profiles')
        .update({ mobile_number: newPhone.trim(), updated_at: new Date().toISOString() })
        .eq('id', uid)
        .select()
        .single();

      if (error) throw new Error(error.message);

      setProfile((prev: any) => ({ ...prev, mobile_number: data.mobile_number }));
      setFormData((prev) => ({ ...prev, mobileNumber: data.mobile_number }));
      Alert.alert('✅ Updated', 'Phone number updated successfully!', [
        { text: 'OK', onPress: () => setEditPhoneModalVisible(false) }
      ]);
    } catch (e: any) {
      Alert.alert('Update Failed', e.message || 'Could not update phone number.');
    } finally {
      setAccountSaving(false);
    }
  };

  // ─── UPDATE EMAIL ─────────────────────────────────────────────────────────
  const handleUpdateEmail = async () => {
    if (!newEmail.trim() || !newEmail.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }
    try {
      setAccountSaving(true);

      // Update email in Supabase Auth (sends confirmation to new email)
      const { error: authError } = await supabase.auth.updateUser({ email: newEmail.trim() });
      if (authError) throw new Error(authError.message);

      Alert.alert(
        '📧 Verification Sent',
        `A confirmation link has been sent to ${newEmail.trim()}. Your email will update once you click the link.`,
        [{ text: 'OK', onPress: () => setEditEmailModalVisible(false) }]
      );
    } catch (e: any) {
      Alert.alert('Update Failed', e.message || 'Could not update email address.');
    } finally {
      setAccountSaving(false);
    }
  };

  // ─── CHANGE PASSWORD ──────────────────────────────────────────────────────
  const handleChangePassword = () => {
    Alert.alert(
      '🔐 Change Password',
      'We will send a password reset link to your registered email address.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send Reset Link',
          onPress: async () => {
            try {
              if (!email) {
                Alert.alert('Error', 'No email address found for your account.');
                return;
              }
              const { error } = await supabase.auth.resetPasswordForEmail(email);
              if (error) throw error;
              Alert.alert('✅ Email Sent', `A password reset link has been sent to ${email}. Please check your inbox.`);
            } catch (e: any) {
              Alert.alert('Error', e.message || 'Failed to send reset email.');
            }
          }
        }
      ]
    );
  };

  // ─── IMAGE UPLOAD ─────────────────────────────────────────────────────────
  // Each stage is wrapped separately so that if something breaks, the alert
  // tells you exactly which stage failed (permission / pick / manipulate /
  // upload / db-save) instead of a generic "upload failed" message.
  const handlePickAndUploadImage = async (useCamera: boolean) => {
    // 1) Permissions
    let status: string;
    try {
      const permResult = useCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      status = permResult.status;
    } catch (err: any) {
      console.error('[Avatar] Permission request threw:', err);
      Alert.alert('Permission Error', err?.message || 'Could not request permission.');
      return;
    }

    if (status !== 'granted') {
      Alert.alert('Permission Denied', `We need ${useCamera ? 'camera' : 'gallery'} permission to change your profile picture. Please enable it in your device Settings > Gramarise.`);
      return;
    }

    // 2) Pick / capture the image
    let pickedUri: string | null = null;
    try {
      const result = useCamera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return; // user backed out, not an error
      }
      pickedUri = result.assets[0].uri;
    } catch (err: any) {
      console.error('[Avatar] Picker threw:', err);
      Alert.alert('Picker Error', err?.message || 'Could not open camera/gallery.');
      return;
    }

    if (!pickedUri) return;

    setUploading(true);

    // 3) Resize/compress
    let manipulatedUri = pickedUri;
    try {
      const manipulated = await ImageManipulator.manipulateAsync(
        pickedUri,
        [{ resize: { width: 300, height: 300 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );
      manipulatedUri = manipulated.uri;
    } catch (err: any) {
      // If resizing fails for any reason, fall back to the original image
      // rather than blocking the whole upload.
      console.error('[Avatar] Manipulate step failed, using original image:', err);
    }

    // 4) Get current user
    let userId: string;
    try {
      const { data: { user }, error: userErr } = await supabase.auth.getUser();
      if (userErr || !user) throw new Error(userErr?.message || 'User session not found. Please log in again.');
      userId = user.id;
    } catch (err: any) {
      console.error('[Avatar] Auth check failed:', err);
      Alert.alert('Session Error', err?.message || 'Could not verify your session.');
      setUploading(false);
      return;
    }

    // 5) Read file as base64
    let base64Data: string;
    try {
      base64Data = await FileSystem.readAsStringAsync(manipulatedUri, { encoding: FileSystem.EncodingType.Base64 });
    } catch (err: any) {
      console.error('[Avatar] Reading file as base64 failed:', err);
      Alert.alert('File Read Error', err?.message || 'Could not read the selected image file.');
      setUploading(false);
      return;
    }

    // 6) Upload to Supabase Storage
    const filePath = `${userId}/${Date.now()}_avatar.jpg`;
    try {
      const { error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(filePath, decode(base64Data), { contentType: 'image/jpeg', upsert: true });

      if (uploadError) throw uploadError;
    } catch (err: any) {
      console.error('[Avatar] Supabase storage upload failed:', err);
      // Common causes surfaced here: bucket "profile-images" doesn't exist,
      // or a Row Level Security policy on storage.objects is blocking insert.
      Alert.alert(
        'Upload Failed',
        (err?.message || 'Could not upload image to storage.') +
        '\n\nIf this keeps happening, check that the "profile-images" bucket exists in Supabase Storage and that its RLS policy allows authenticated users to upload.'
      );
      setUploading(false);
      return;
    }

    // 7) Get public URL and save to profile
    try {
      const { data: publicUrlData } = supabase.storage.from('profile-images').getPublicUrl(filePath);
      const publicUrl = publicUrlData.publicUrl;

      const { error: dbError } = await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', userId);
      if (dbError) throw dbError;

      setProfile((prev: any) => ({ ...prev, avatar_url: publicUrl }));
      Alert.alert('Success', 'Profile photo updated successfully!');
    } catch (err: any) {
      console.error('[Avatar] Saving avatar_url to profile failed:', err);
      Alert.alert('Save Failed', err?.message || 'Image uploaded but could not be saved to your profile.');
    } finally {
      setUploading(false);
    }
  };

  const handleUnlockCourse = async (course: any) => {
    const remaining = stats.points - (unlockedCourseIds.length * 30);
    if (remaining < course.cost) {
      Alert.alert('Insufficient XP', `You need ${course.cost} XP to unlock this course. Currently you have ${remaining} XP.`);
      return;
    }
    Alert.alert('Unlock Course', `Use ${course.cost} XP to unlock "${course.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Unlock', onPress: async () => {
        await unlockCourse(course.id);
        Alert.alert('Unlocked! 🎉', 'You have successfully unlocked this course.');
      }}
    ]);
  };

  const handleWatchVideo = (url: string) => {
    Linking.openURL(url).catch(() => Alert.alert('Error', 'Unable to open course link'));
  };

  const handleSignOut = async () => {
  try {
    console.log("Sign out started");

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.log("Sign out error:", error);
      Alert.alert("Error", error.message);
      return;
    }

    console.log("Sign out successful");
    Alert.alert("Success", "Logged out successfully");

    // Navigate to Login screen
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });

  } catch (err) {
    console.log("Unexpected error:", err);
    Alert.alert("Error", "Something went wrong");
  }
};

  const handleDeleteAccount = () => {
    Alert.alert(
      '⚠️ Delete Account',
      'This will permanently delete your account, all your data, listings, posts, and farm records. This action CANNOT be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'I Understand, Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Final Confirmation',
              'Type your email to confirm deletion. This is irreversible.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete Forever',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      await supabase.auth.signOut();
                      await AsyncStorage.clear();
                      Alert.alert('Account Deleted', 'Your account has been scheduled for deletion.');
                    } catch (e: any) {
                      Alert.alert('Error', e.message || 'Failed to delete account.');
                    }
                  }
                }
              ]
            );
          }
        }
      ]
    );
  };

  const handleContactSupport = () => {
    Linking.openURL('mailto:hasmithapranav@gmail.com?subject=Help%20Request%20-%20Gramarise%20App').catch(() => {
      Alert.alert('Error', 'Could not open email client. Please email hasmithapranav@gmail.com directly.');
    });
  };

  const remainingXPPoints = stats.points - (unlockedCourseIds.length * 30);
  const nextTierProgress = (remainingXPPoints % 100) / 100;
  const farmerTier = remainingXPPoints < 100 ? 'Bronze Farmer' : remainingXPPoints < 300 ? 'Silver Farmer' : remainingXPPoints < 600 ? 'Gold Farmer' : 'Platinum Agri-Expert 👑';

  if (loading && !profile) {
    return (
      <SafeAreaView style={[styles.center, isDarkMode && styles.darkContainer]}>
        <ActivityIndicator size="large" color={accentColor} />
        <Text style={[styles.loadingText, isDarkMode && styles.whiteText]}>Gathering farmer credentials...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, isDarkMode && styles.darkContainer]}>
      
      {/* Navbar */}
      <View style={[styles.navbar, isDarkMode && styles.darkNavbar]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft color={isDarkMode ? '#e5e7eb' : '#1f2937'} size={20} />
          <Text style={[styles.backBtnText, isDarkMode && styles.whiteText]}>Back</Text>
        </TouchableOpacity>

        <View style={styles.navCenter}>
          <View style={[styles.badgeIndicator, { backgroundColor: accentColor + '20' }]}>
            <User color={accentColor} size={18} />
          </View>
          <Text style={[styles.navTitle, isDarkMode && styles.whiteText]}>My Agri Profile</Text>
        </View>

        <View style={{ width: 72 }} />
      </View>

      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={true} 
        contentContainerStyle={{ paddingBottom: 60 }}
      >
        
        {/* SECTION 1: Farmer Identity Card */}
        <View style={[styles.profileCard, isDarkMode && styles.darkCard]}>
          <View style={styles.profileMain}>
            <View style={styles.avatarWrapper}>
              {profile?.avatar_url ? (
                <Image source={{ uri: profile.avatar_url }} style={[styles.avatarImg as any, { borderColor: accentColor }]} />
              ) : (
                <View style={[styles.avatarPlaceholder, { backgroundColor: accentColor + '10', borderColor: accentColor }]}>
                  <User color={accentColor} size={48} />
                </View>
              )}
              {uploading && (
                <View style={styles.avatarLoader}>
                  <ActivityIndicator size="small" color="white" />
                </View>
              )}
              <TouchableOpacity 
                style={[styles.avatarEditBtn, { backgroundColor: accentColor }]}
                onPress={() => Alert.alert('Upload Avatar', 'Choose profile photo source:', [
                  { text: 'Camera', onPress: () => handlePickAndUploadImage(true) },
                  { text: 'Gallery', onPress: () => handlePickAndUploadImage(false) },
                  { text: 'Cancel', style: 'cancel' }
                ])}
              >
                <Camera size={14} color="white" />
              </TouchableOpacity>
            </View>

            <View style={styles.profileBioDetails}>
              <View className="flex-row items-center flex-wrap">
                <Text style={[styles.farmerName, isDarkMode && styles.whiteText]}>{profile?.full_name || 'Farmer Name'}</Text>
                <TouchableOpacity onPress={() => setEditModalVisible(true)} style={styles.inlineEditBtn}>
                  <Edit3 size={14} color={accentColor} />
                </TouchableOpacity>
              </View>
              <Text style={styles.usernameText}>@{profile?.username || 'farmer_' + profile?.id?.substring(0, 5)}</Text>
              <View className="flex-row items-center mt-1">
                <MapPin size={12} color="#9ca3af" />
                <Text className="text-xs text-gray-500 ml-1">{profile?.village || 'Unknown Village'}, {profile?.district || 'District'}</Text>
              </View>
            </View>
          </View>

          <View style={styles.metaInfoGrid}>
            <View className="flex-row justify-between items-center py-2.5 border-b border-gray-100">
              <View className="flex-row items-center">
                <Mail size={14} color="#6b7280" />
                <Text style={[styles.metaLabel, isDarkMode && styles.grayTextLight]}>Email Address</Text>
              </View>
              <Text style={[styles.metaVal, isDarkMode && styles.whiteText]}>{email || 'None'}</Text>
            </View>
            <View className="flex-row justify-between items-center py-2.5 border-b border-gray-100">
              <View className="flex-row items-center">
                <Phone size={14} color="#6b7280" />
                <Text style={[styles.metaLabel, isDarkMode && styles.grayTextLight]}>Phone Number</Text>
              </View>
              <Text style={[styles.metaVal, isDarkMode && styles.whiteText]}>+91 {profile?.mobile_number || 'N/A'}</Text>
            </View>
            <View className="flex-row justify-between items-center py-2.5">
              <View className="flex-row items-center">
                <Globe size={14} color="#6b7280" />
                <Text style={[styles.metaLabel, isDarkMode && styles.grayTextLight]}>State & Language</Text>
              </View>
              <Text style={[styles.metaVal, isDarkMode && styles.whiteText]}>{profile?.state || 'Not Set'} ({profile?.preferred_language || 'English'})</Text>
            </View>
          </View>

          <TouchableOpacity 
            onPress={() => setEditModalVisible(true)} 
            style={[styles.editProfileFullBtn, { borderColor: accentColor }]}
          >
            <Edit3 size={14} color={accentColor} />
            <Text style={[styles.editProfileFullBtnText, { color: accentColor }]}>Edit Details</Text>
          </TouchableOpacity>
        </View>

        {/* SECTION 2: Gamified Rewards & Wallet */}
        <View style={[styles.rewardCard, isDarkMode && styles.darkCard]}>
          <View className="flex-row justify-between items-start mb-3">
            <View>
              <View className="flex-row items-center">
                <Trophy color="#d97706" size={20} />
                <Text style={styles.rewardTitle}>Agri-Wallet & Learning XP</Text>
              </View>
              <Text style={[styles.profitHeadline, isDarkMode && styles.whiteText]}>₹{stats.profit.toLocaleString('en-IN')}</Text>
              <Text style={styles.profitSub}>Accumulated Margin Profit</Text>
            </View>
            <View style={styles.xpBadge}>
              <TrendingUp color="#16a34a" size={14} />
              <Text style={styles.xpText}>{remainingXPPoints} XP</Text>
            </View>
          </View>

          <View style={styles.tierContainer}>
            <View className="flex-row justify-between mb-1.5">
              <Text style={styles.tierName}>{farmerTier}</Text>
              <Text style={styles.tierProgressText}>{Math.floor(nextTierProgress * 100)}% to Next Tier</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${nextTierProgress * 100}%`, backgroundColor: accentColor }]} />
            </View>
          </View>

          <Text style={[styles.xpExplainText, isDarkMode && styles.grayTextLight]}>
            Earn 1 XP point for every ₹10 of margin profit recorded in the Crop Expense Manager. Spend XP to unlock vocational crafts & agriculture courses in the Smart Academy.
          </Text>
        </View>

        {/* SECTION 4: Activity History */}
        <View style={[styles.collapsibleCard, isDarkMode && styles.darkCard]}>
          <TouchableOpacity style={styles.collapsibleHeader} onPress={() => setHistoryExpanded(!historyExpanded)}>
            <View className="flex-row items-center">
              <Calendar size={18} color={accentColor} />
              <Text style={[styles.collapsibleTitle, isDarkMode && styles.whiteText]}>My Activity History</Text>
            </View>
            {historyExpanded ? <ChevronUp size={18} color="#6b7280" /> : <ChevronDown size={18} color="#6b7280" />}
          </TouchableOpacity>

          {historyExpanded && (
            <View style={styles.collapsibleContent}>
              <View style={styles.subTabRow}>
                {(['harvests', 'listings', 'community'] as const).map((tab) => (
                  <TouchableOpacity key={tab} onPress={() => setHistorySection(tab)} style={[styles.subTabItem, historySection === tab && { backgroundColor: accentColor }]}>
                    <Text style={[styles.subTabText, historySection === tab && { color: 'white', fontWeight: 'bold' }]}>
                      {tab === 'harvests' ? `Harvests (${harvestsList.length})` : tab === 'listings' ? `Listings (${postedJobsList.length + postedProductsList.length})` : `Discussions (${communityPostsList.length})`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.historyListContainer}>
                {historySection === 'harvests' && (
                  harvestsList.length === 0 ? <Text style={styles.emptyText}>No crop harvest logs found.</Text> :
                  harvestsList.map((item) => (
                    <View key={item.id} style={[styles.historyItemCard, isDarkMode && styles.darkInput]}>
                      <View style={styles.historyIconCircle}><Calendar size={16} color={accentColor} /></View>
                      <View className="flex-1 ml-3">
                        <Text style={[styles.historyTitleText, isDarkMode && styles.whiteText]}>{item.crop_name}</Text>
                        <Text style={styles.historySubText}>Harvested on {item.activity_date}</Text>
                      </View>
                      <Text style={[styles.harvestBadge, { color: accentColor, borderColor: accentColor }]}>Harvest</Text>
                    </View>
                  ))
                )}

                {historySection === 'listings' && (
                  postedJobsList.length === 0 && postedProductsList.length === 0 ?
                  <Text style={styles.emptyText}>You have not posted any marketplace listings yet.</Text> :
                  <View>
                    {postedJobsList.map((job) => (
                      <View key={job.id} style={[styles.historyItemCard, isDarkMode && styles.darkInput]}>
                        <View style={[styles.historyIconCircle, { backgroundColor: '#f0fdf4' }]}><Briefcase size={16} color="#16a34a" /></View>
                        <View className="flex-1 ml-3">
                          <Text style={[styles.historyTitleText, isDarkMode && styles.whiteText]}>{job.title}</Text>
                          <Text style={styles.historySubText}>Wage: ₹{job.wage || job.salary} | {job.location}</Text>
                        </View>
                        <Text className="text-[10px] bg-green-100 text-green-800 font-bold px-2.5 py-1 rounded-full uppercase">Job</Text>
                      </View>
                    ))}
                    {postedProductsList.map((product) => (
                      <View key={product.id} style={[styles.historyItemCard, isDarkMode && styles.darkInput]}>
                        <View style={[styles.historyIconCircle, { backgroundColor: '#eff6ff' }]}><ShoppingBag size={16} color="#2563eb" /></View>
                        <View className="flex-1 ml-3">
                          <Text style={[styles.historyTitleText, isDarkMode && styles.whiteText]}>{product.title}</Text>
                          <Text style={styles.historySubText}>₹{product.price || product.rental_price} | {product.category}</Text>
                        </View>
                        <Text className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2.5 py-1 rounded-full uppercase">Product</Text>
                      </View>
                    ))}
                  </View>
                )}

                {historySection === 'community' && (
                  communityPostsList.length === 0 ? <Text style={styles.emptyText}>You haven't posted any discussions yet.</Text> :
                  communityPostsList.map((post) => (
                    <View key={post.id} style={[styles.historyItemCard, isDarkMode && styles.darkInput]}>
                      <View style={[styles.historyIconCircle, { backgroundColor: '#fff7ed' }]}><MessageSquare size={16} color="#ea580c" /></View>
                      <View className="flex-1 ml-3">
                        <Text style={[styles.historyTitleText, isDarkMode && styles.whiteText]} numberOfLines={1}>{post.content || 'Discussion Post'}</Text>
                        <Text style={styles.historySubText}>{post.category || 'General'} | Likes: {post.likes_count}</Text>
                      </View>
                      <Text className="text-[10px] bg-orange-100 text-orange-800 font-bold px-2.5 py-1 rounded-full uppercase">Post</Text>
                    </View>
                  ))
                )}
              </View>
            </View>
          )}
        </View>

        {/* SECTION 5: Saved Items */}
        <View style={[styles.collapsibleCard, isDarkMode && styles.darkCard, { marginBottom: 20 }]}>
          <TouchableOpacity style={styles.collapsibleHeader} onPress={() => setSavedExpanded(!savedExpanded)}>
            <View className="flex-row items-center">
              <Bookmark size={18} color={accentColor} />
              <Text style={[styles.collapsibleTitle, isDarkMode && styles.whiteText]}>My Saved Items</Text>
            </View>
            {savedExpanded ? <ChevronUp size={18} color="#6b7280" /> : <ChevronDown size={18} color="#6b7280" />}
          </TouchableOpacity>

          {savedExpanded && (
            <View style={styles.collapsibleContent}>
              <View style={styles.subTabRow}>
                {(['products', 'jobs'] as const).map((tab) => (
                  <TouchableOpacity key={tab} onPress={() => setSavedSection(tab)} style={[styles.subTabItem, savedSection === tab && { backgroundColor: accentColor }]}>
                    <Text style={[styles.subTabText, savedSection === tab && { color: 'white', fontWeight: 'bold' }]}>
                      {tab === 'products' ? `Products (${savedProducts.length})` : `Jobs (${savedJobs.length})`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.historyListContainer}>
                {savedSection === 'products' && (
                  savedProducts.length === 0 ? <Text style={styles.emptyText}>No saved products yet.</Text> :
                  savedProducts.map((product) => (
                    <View key={product.id} style={[styles.historyItemCard, isDarkMode && styles.darkInput]}>
                      {product.images && product.images.length > 0 ? (
                        <Image source={{ uri: product.images[0] }} style={{ width: 44, height: 44, borderRadius: 8 }} />
                      ) : (
                        <View style={[styles.historyIconCircle, { backgroundColor: '#f3f4f6' }]}><Tag size={16} color="#4b5563" /></View>
                      )}
                      <View className="flex-1 ml-3">
                        <Text style={[styles.historyTitleText, isDarkMode && styles.whiteText]}>{product.title}</Text>
                        <Text style={styles.historySubText}>₹{product.price || product.rental_price} | {product.location}</Text>
                      </View>
                      <TouchableOpacity onPress={() => toggleProductBookmark(product)} style={styles.unbookmarkBtn}>
                        <X size={16} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  ))
                )}

                {savedSection === 'jobs' && (
                  savedJobs.length === 0 ? <Text style={styles.emptyText}>No saved jobs yet.</Text> :
                  savedJobs.map((job) => (
                    <View key={job.id} style={[styles.historyItemCard, isDarkMode && styles.darkInput]}>
                      <View style={[styles.historyIconCircle, { backgroundColor: '#f0fdf4' }]}><Briefcase size={16} color="#16a34a" /></View>
                      <View className="flex-1 ml-3">
                        <Text style={[styles.historyTitleText, isDarkMode && styles.whiteText]}>{job.title}</Text>
                        <Text style={styles.historySubText}>₹{job.wage || job.salary}/day | {job.location}</Text>
                      </View>
                      <TouchableOpacity onPress={() => toggleJobBookmark(job)} style={styles.unbookmarkBtn}>
                        <X size={16} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  ))
                )}
              </View>
            </View>
          )}
        </View>

        {/* SECTION 6: Account & Security */}
        <View style={[styles.collapsibleCard, isDarkMode && styles.darkCard]}>
          <TouchableOpacity style={styles.collapsibleHeader} onPress={() => setAccountExpanded(!accountExpanded)}>
            <View className="flex-row items-center">
              <View style={[styles.sectionIconCircle, { backgroundColor: '#ede9fe' }]}>
                <Shield size={18} color="#7c3aed" />
              </View>
              <Text style={[styles.collapsibleTitle, isDarkMode && styles.whiteText]}>Account & Security</Text>
            </View>
            {accountExpanded ? <ChevronUp size={18} color="#6b7280" /> : <ChevronDown size={18} color="#6b7280" />}
          </TouchableOpacity>

          {accountExpanded && (
            <View style={styles.collapsibleContent}>
              

              {/* Update Phone */}
              <TouchableOpacity
                style={[styles.settingsRow, isDarkMode && styles.darkSettingsRow]}
                onPress={() => {
                  setNewPhone(profile?.mobile_number || '');
                  setEditPhoneModalVisible(true);
                }}
              >
                <View style={styles.settingsRowLeft}>
                  <View style={[styles.settingsIconBg, { backgroundColor: '#dbeafe' }]}>
                    <Smartphone size={16} color="#2563eb" />
                  </View>
                  <View>
                    <Text style={[styles.settingsRowTitle, isDarkMode && styles.whiteText]}>Update Phone Number</Text>
                    <Text style={styles.settingsRowSub}>+91 {profile?.mobile_number || 'Not set'}</Text>
                  </View>
                </View>
                <ChevronRight size={16} color="#9ca3af" />
              </TouchableOpacity>

              {/* Update Email */}
              <TouchableOpacity
                style={[styles.settingsRow, isDarkMode && styles.darkSettingsRow, { borderBottomWidth: 0 }]}
                onPress={() => {
                  setNewEmail(email || '');
                  setEditEmailModalVisible(true);
                }}
              >
                <View style={styles.settingsRowLeft}>
                  <View style={[styles.settingsIconBg, { backgroundColor: '#f0fdf4' }]}>
                    <Mail size={16} color="#16a34a" />
                  </View>
                  <View>
                    <Text style={[styles.settingsRowTitle, isDarkMode && styles.whiteText]}>Update Email Address</Text>
                    <Text style={styles.settingsRowSub}>{email || 'Not linked'}</Text>
                  </View>
                </View>
                <View style={styles.verifiedBadge}>
                  <CheckCircle size={12} color="#16a34a" />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              </TouchableOpacity>
            </View>
          )}
        </View>

        

        {/* SECTION 8: Help & Support */}
        <View style={[styles.collapsibleCard, isDarkMode && styles.darkCard]}>
          <TouchableOpacity style={styles.collapsibleHeader} onPress={() => setHelpExpanded(!helpExpanded)}>
            <View className="flex-row items-center">
              <View style={[styles.sectionIconCircle, { backgroundColor: '#dbeafe' }]}>
                <HelpCircle size={18} color="#2563eb" />
              </View>
              <Text style={[styles.collapsibleTitle, isDarkMode && styles.whiteText]}>Help & Support</Text>
            </View>
            {helpExpanded ? <ChevronUp size={18} color="#6b7280" /> : <ChevronDown size={18} color="#6b7280" />}
          </TouchableOpacity>

          {helpExpanded && (
            <View style={styles.collapsibleContent}>
              <TouchableOpacity style={[styles.settingsRow, isDarkMode && styles.darkSettingsRow]} onPress={() => setHelpModalVisible(true)}>
                <View style={styles.settingsRowLeft}>
                  <View style={[styles.settingsIconBg, { backgroundColor: '#dbeafe' }]}>
                    <HelpCircle size={16} color="#2563eb" />
                  </View>
                  <View>
                    <Text style={[styles.settingsRowTitle, isDarkMode && styles.whiteText]}>Help Center / FAQ</Text>
                    <Text style={styles.settingsRowSub}>Find answers to common questions</Text>
                  </View>
                </View>
                <ChevronRight size={16} color="#9ca3af" />
              </TouchableOpacity>

              <TouchableOpacity style={[styles.settingsRow, isDarkMode && styles.darkSettingsRow, { borderBottomWidth: 0 }]} onPress={handleContactSupport}>
                <View style={styles.settingsRowLeft}>
                  <View style={[styles.settingsIconBg, { backgroundColor: '#f0fdf4' }]}>
                    <Mail size={16} color="#16a34a" />
                  </View>
                  <View>
                    <Text style={[styles.settingsRowTitle, isDarkMode && styles.whiteText]}>Contact Support</Text>
                    <Text style={styles.settingsRowSub}>hasmithapranav@gmail.com</Text>
                  </View>
                </View>
                <ExternalLink size={16} color="#9ca3af" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* SECTION 9: Legal & Policies */}
        <View style={[styles.collapsibleCard, isDarkMode && styles.darkCard]}>
          <TouchableOpacity style={styles.collapsibleHeader} onPress={() => setLegalExpanded(!legalExpanded)}>
            <View className="flex-row items-center">
              <View style={[styles.sectionIconCircle, { backgroundColor: '#f3e8ff' }]}>
                <FileText size={18} color="#9333ea" />
              </View>
              <Text style={[styles.collapsibleTitle, isDarkMode && styles.whiteText]}>Legal & Policies</Text>
            </View>
            {legalExpanded ? <ChevronUp size={18} color="#6b7280" /> : <ChevronDown size={18} color="#6b7280" />}
          </TouchableOpacity>

          {legalExpanded && (
            <View style={styles.collapsibleContent}>
              <TouchableOpacity style={[styles.settingsRow, isDarkMode && styles.darkSettingsRow]} onPress={() => setPrivacyModalVisible(true)}>
                <View style={styles.settingsRowLeft}>
                  <View style={[styles.settingsIconBg, { backgroundColor: '#ede9fe' }]}>
                    <Shield size={16} color="#7c3aed" />
                  </View>
                  <View>
                    <Text style={[styles.settingsRowTitle, isDarkMode && styles.whiteText]}>Privacy Policy</Text>
                    <Text style={styles.settingsRowSub}>How we collect, use, and protect your data</Text>
                  </View>
                </View>
                <ChevronRight size={16} color="#9ca3af" />
              </TouchableOpacity>

              <TouchableOpacity style={[styles.settingsRow, isDarkMode && styles.darkSettingsRow]} onPress={() => setTermsModalVisible(true)}>
                <View style={styles.settingsRowLeft}>
                  <View style={[styles.settingsIconBg, { backgroundColor: '#dbeafe' }]}>
                    <FileText size={16} color="#2563eb" />
                  </View>
                  <View>
                    <Text style={[styles.settingsRowTitle, isDarkMode && styles.whiteText]}>Terms of Service</Text>
                    <Text style={styles.settingsRowSub}>Usage terms and conditions</Text>
                  </View>
                </View>
                <ChevronRight size={16} color="#9ca3af" />
              </TouchableOpacity>

              {/* Community Guidelines — inline modal, no external link */}
              <TouchableOpacity style={[styles.settingsRow, isDarkMode && styles.darkSettingsRow, { borderBottomWidth: 0 }]} onPress={() => setCommunityGuidelinesModalVisible(true)}>
                <View style={styles.settingsRowLeft}>
                  <View style={[styles.settingsIconBg, { backgroundColor: '#f0fdf4' }]}>
                    <Heart size={16} color="#16a34a" />
                  </View>
                  <View>
                    <Text style={[styles.settingsRowTitle, isDarkMode && styles.whiteText]}>Community Guidelines</Text>
                    <Text style={styles.settingsRowSub}>Rules for respectful interactions</Text>
                  </View>
                </View>
                <ChevronRight size={16} color="#9ca3af" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* SECTION 10: About Gramarise */}
        <View style={[styles.collapsibleCard, isDarkMode && styles.darkCard]}>
          <TouchableOpacity style={styles.collapsibleHeader} onPress={() => setAboutExpanded(!aboutExpanded)}>
            <View className="flex-row items-center">
              <View style={[styles.sectionIconCircle, { backgroundColor: '#f0fdf4' }]}>
                <Info size={18} color="#16a34a" />
              </View>
              <Text style={[styles.collapsibleTitle, isDarkMode && styles.whiteText]}>About Gramarise</Text>
            </View>
            {aboutExpanded ? <ChevronUp size={18} color="#6b7280" /> : <ChevronDown size={18} color="#6b7280" />}
          </TouchableOpacity>

          {aboutExpanded && (
            <View style={styles.collapsibleContent}>
              <TouchableOpacity style={[styles.settingsRow, isDarkMode && styles.darkSettingsRow, { borderBottomWidth: 0 }]} onPress={() => setAboutModalVisible(true)}>
                <View style={styles.settingsRowLeft}>
                  <View style={[styles.settingsIconBg, { backgroundColor: '#f0fdf4' }]}>
                    <Info size={16} color="#16a34a" />
                  </View>
                  <View>
                    <Text style={[styles.settingsRowTitle, isDarkMode && styles.whiteText]}>About This App</Text>
                    <Text style={styles.settingsRowSub}>Version, mission, and team info</Text>
                  </View>
                </View>
                <ChevronRight size={16} color="#9ca3af" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* SECTION 11: Danger Zone */}
        
<View style={[styles.collapsibleCard, isDarkMode && styles.darkCard, { marginBottom: 30, borderColor: '#fecaca', borderWidth: 1 }]}>
  <TouchableOpacity style={styles.collapsibleHeader} onPress={() => setDangerExpanded(!dangerExpanded)}>
    <View className="flex-row items-center">
      <View style={[styles.sectionIconCircle, { backgroundColor: '#fef2f2' }]}>
        <AlertTriangle size={18} color="#ef4444" />
      </View>
      <Text style={[styles.collapsibleTitle, { color: '#ef4444' }]}>Danger Zone</Text>
    </View>
    {dangerExpanded ? <ChevronUp size={18} color="#ef4444" /> : <ChevronDown size={18} color="#ef4444" />}
  </TouchableOpacity>

  {dangerExpanded && (
    <View style={styles.collapsibleContent}>
      <TouchableOpacity style={[styles.dangerRow, { borderBottomWidth: 0 }]} onPress={handleSignOut}>
        <View style={styles.settingsRowLeft}>
          <View style={[styles.settingsIconBg, { backgroundColor: '#fef3c7' }]}>
            <LogOut size={16} color="#d97706" />
          </View>
          <View>
            <Text style={[styles.settingsRowTitle, { color: '#d97706' }]}>Sign Out</Text>
            <Text style={styles.settingsRowSub}>Log out of your Gramarise account</Text>
          </View>
        </View>
        <ChevronRight size={16} color="#d97706" />
      </TouchableOpacity>
    </View>
  )}
</View>

        {/* Footer Branding */}
        <View style={styles.footerBrand}>
          <Text style={[styles.footerEmoji]}>🌾</Text>
          <Text style={[styles.footerAppName, isDarkMode && styles.whiteText]}>Gramarise</Text>
          <Text style={[styles.footerTagline, isDarkMode && styles.grayTextLight]}>Empowering Rural India, One Farmer at a Time</Text>
          <Text style={[styles.footerVersion, isDarkMode && styles.grayTextLight]}>Version 1.0.0 • Made with ❤️ in India</Text>
        </View>

      </ScrollView>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* MODAL: Edit Profile */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <Modal animationType="slide" transparent visible={editModalVisible} onRequestClose={() => setEditModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDarkMode && styles.darkModalContent]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isDarkMode && styles.whiteText]}>Edit Profile Details</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)} disabled={saving}>
                <X size={20} color={isDarkMode ? 'white' : '#1f2937'} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: Dimensions.get('window').height * 0.7 }}>
              {[
                { label: 'Full Name', key: 'fullName', placeholder: 'Enter Full Name' },
                { label: 'Username', key: 'username', placeholder: 'e.g. john_agri', autoCapitalize: 'none' as const },
                { label: 'Mobile Number', key: 'mobileNumber', placeholder: '10-digit number', keyboardType: 'phone-pad' as const },
              ].map(({ label, key, placeholder, ...rest }) => (
                <View key={key} className="mb-4">
                  <Text style={styles.fieldLabel}>{label}</Text>
                  <TextInput
                    style={[styles.modalInput, isDarkMode && styles.darkInput]}
                    value={formData[key as keyof typeof formData]}
                    onChangeText={(val) => setFormData(prev => ({ ...prev, [key]: val }))}
                    placeholder={placeholder}
                    placeholderTextColor="#9ca3af"
                    editable={!saving}
                    {...rest}
                  />
                </View>
              ))}

              <View className="mb-4 flex-row justify-between" style={{ gap: 10 }}>
                {[{ label: 'Village', key: 'village' }, { label: 'District', key: 'district' }].map(({ label, key }) => (
                  <View key={key} style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>{label}</Text>
                    <TextInput
                      style={[styles.modalInput, isDarkMode && styles.darkInput]}
                      value={formData[key as keyof typeof formData]}
                      onChangeText={(val) => setFormData(prev => ({ ...prev, [key]: val }))}
                      placeholder={label}
                      placeholderTextColor="#9ca3af"
                      editable={!saving}
                    />
                  </View>
                ))}
              </View>

              <View className="mb-4 flex-row justify-between" style={{ gap: 10 }}>
                {[{ label: 'State', key: 'state' }, { label: 'Language', key: 'language' }].map(({ label, key }) => (
                  <View key={key} style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>{label}</Text>
                    <TextInput
                      style={[styles.modalInput, isDarkMode && styles.darkInput]}
                      value={formData[key as keyof typeof formData]}
                      onChangeText={(val) => setFormData(prev => ({ ...prev, [key]: val }))}
                      placeholder={label}
                      placeholderTextColor="#9ca3af"
                      editable={!saving}
                    />
                  </View>
                ))}
              </View>

              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: saving ? '#9ca3af' : accentColor }]}
                onPress={handleUpdateProfile}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text style={styles.saveBtnText}>Save Profile Credentials</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* MODAL: Update Phone Number */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <Modal animationType="slide" transparent visible={editPhoneModalVisible} onRequestClose={() => setEditPhoneModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDarkMode && styles.darkModalContent]}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Smartphone size={20} color="#2563eb" />
                <Text style={[styles.modalTitle, isDarkMode && styles.whiteText, { marginLeft: 8 }]}>Update Phone Number</Text>
              </View>
              <TouchableOpacity onPress={() => setEditPhoneModalVisible(false)} disabled={accountSaving}>
                <X size={20} color={isDarkMode ? 'white' : '#1f2937'} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.fieldLabel, { marginBottom: 8 }]}>New Mobile Number</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
              <View style={[styles.prefixBox, isDarkMode && styles.darkInput]}>
                <Text style={[{ fontSize: 14, fontWeight: '600', color: isDarkMode ? 'white' : '#1f2937' }]}>+91</Text>
              </View>
              <TextInput
                style={[styles.modalInput, isDarkMode && styles.darkInput, { flex: 1, marginLeft: 8 }]}
                value={newPhone}
                onChangeText={setNewPhone}
                placeholder="10-digit number"
                placeholderTextColor="#9ca3af"
                keyboardType="phone-pad"
                maxLength={10}
                editable={!accountSaving}
              />
            </View>

            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: accountSaving ? '#9ca3af' : '#2563eb' }]}
              onPress={handleUpdatePhone}
              disabled={accountSaving}
            >
              {accountSaving ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text style={styles.saveBtnText}>Update Phone Number</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* MODAL: Update Email */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <Modal animationType="slide" transparent visible={editEmailModalVisible} onRequestClose={() => setEditEmailModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDarkMode && styles.darkModalContent]}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Mail size={20} color="#16a34a" />
                <Text style={[styles.modalTitle, isDarkMode && styles.whiteText, { marginLeft: 8 }]}>Update Email Address</Text>
              </View>
              <TouchableOpacity onPress={() => setEditEmailModalVisible(false)} disabled={accountSaving}>
                <X size={20} color={isDarkMode ? 'white' : '#1f2937'} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.fieldLabel, { marginBottom: 8 }]}>New Email Address</Text>
            <TextInput
              style={[styles.modalInput, isDarkMode && styles.darkInput, { marginBottom: 10 }]}
              value={newEmail}
              onChangeText={setNewEmail}
              placeholder="Enter new email"
              placeholderTextColor="#9ca3af"
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!accountSaving}
            />
            <Text style={[styles.infoNote, isDarkMode && styles.grayTextLight]}>
              A verification link will be sent to your new email. Your email updates after you confirm it.
            </Text>

            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: accountSaving ? '#9ca3af' : '#16a34a', marginTop: 16 }]}
              onPress={handleUpdateEmail}
              disabled={accountSaving}
            >
              {accountSaving ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text style={styles.saveBtnText}>Send Verification & Update</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* MODAL: Smart Academy */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <Modal animationType="slide" transparent visible={rewardsModalVisible} onRequestClose={() => setRewardsModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDarkMode && styles.darkModalContent]}>
            <View style={styles.modalHeader}>
              <View className="flex-row items-center">
                <Trophy color="#d97706" size={20} />
                <Text style={[styles.modalTitle, isDarkMode && styles.whiteText, { marginLeft: 6 }]}>Smart Academy Courses</Text>
              </View>
              <TouchableOpacity onPress={() => setRewardsModalVisible(false)}>
                <X size={20} color={isDarkMode ? 'white' : '#1f2937'} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalXPHeader}>
              <Text style={styles.modalXPLabel}>Remaining Points Balance:</Text>
              <Text style={[styles.modalXPVal, { color: accentColor }]}>{remainingXPPoints} XP</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: Dimensions.get('window').height * 0.6 }}>
              {PREMIUM_COURSES.map((course) => {
                const unlocked = isCourseUnlocked(course.id);
                return (
                  <View key={course.id} style={[styles.premiumCourseCard, isDarkMode && styles.darkInput]}>
                    <View className="flex-row justify-between items-start mb-2">
                      <View className="flex-1 pr-4">
                        <Text style={[styles.courseTitle, isDarkMode && styles.whiteText]}>{course.title}</Text>
                        <Text style={styles.courseCategory}>{course.category}</Text>
                      </View>
                      <View>
                        {unlocked ? (
                          <View className="bg-green-100 px-2 py-0.5 rounded-md">
                            <Text className="text-[10px] text-green-700 font-extrabold">UNLOCKED</Text>
                          </View>
                        ) : (
                          <View className="bg-yellow-100 px-2 py-0.5 rounded-md flex-row items-center">
                            <Lock size={10} color="#ca8a04" />
                            <Text className="text-[10px] text-yellow-700 font-extrabold ml-1">{course.cost} XP</Text>
                          </View>
                        )}
                      </View>
                    </View>
                    {unlocked ? (
                      <TouchableOpacity style={[styles.watchBtn, { backgroundColor: accentColor }]} onPress={() => handleWatchVideo(course.video_url)}>
                        <Play size={12} color="white" fill="white" />
                        <Text style={styles.watchBtnText}>Open Video Training</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity style={styles.lockBtn} onPress={() => handleUnlockCourse(course)}>
                        <Lock size={12} color="#ca8a04" />
                        <Text style={styles.lockBtnText}>Unlock with {course.cost} XP</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* MODAL: Privacy Policy */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <Modal animationType="slide" transparent visible={privacyModalVisible} onRequestClose={() => setPrivacyModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDarkMode && styles.darkModalContent]}>
            <View style={styles.modalHeader}>
              <View className="flex-row items-center">
                <Shield color="#7c3aed" size={20} />
                <Text style={[styles.modalTitle, isDarkMode && styles.whiteText, { marginLeft: 8 }]}>Privacy Policy</Text>
              </View>
              <TouchableOpacity onPress={() => setPrivacyModalVisible(false)}>
                <X size={20} color={isDarkMode ? 'white' : '#1f2937'} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: Dimensions.get('window').height * 0.65 }}>
              <View style={styles.policyDateBadge}>
                <Text style={styles.policyDateText}>Last Updated: May 2026</Text>
              </View>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>1. Information We Collect</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                We collect information you provide directly, including your name, phone number, email address, village, district, state, and preferred language. We also collect farm-related data such as crop records, harvest logs, expense entries, and marketplace listings that you voluntarily create within the app.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>2. How We Use Your Data</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                Your data is used to provide personalized farming insights, match you with relevant marketplace listings, deliver weather alerts for your region, calculate your Agri-Wallet XP rewards, and improve our agricultural services. We never sell your personal information to third parties.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>3. Data Storage & Security</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                All data is stored securely using Supabase cloud infrastructure with industry-standard encryption (AES-256) at rest and TLS in transit. Profile images are stored in secure cloud storage buckets with restricted access policies.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>4. Data Sharing</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                We share limited data only with: weather service providers (your location for accurate forecasts), government scheme databases (to match you with eligible schemes), and AI crop analysis services (anonymized crop images). Community posts are visible to all users as intended.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>5. Your Rights</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                You have the right to access, correct, export, or delete your personal data at any time through the app settings. You can request a full data export by contacting hasmithapranav@gmail.com. Account deletion is permanent and irreversible.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>6. Cookies & Analytics</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                We use anonymous usage analytics to understand app performance and feature adoption. No tracking cookies are used. You may opt out of analytics through the notification preferences section.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>7. Contact Us</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                For privacy-related inquiries, contact us at hasmithapranav@gmail.com.
              </Text>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* MODAL: Terms of Service */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <Modal animationType="slide" transparent visible={termsModalVisible} onRequestClose={() => setTermsModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDarkMode && styles.darkModalContent]}>
            <View style={styles.modalHeader}>
              <View className="flex-row items-center">
                <FileText color="#2563eb" size={20} />
                <Text style={[styles.modalTitle, isDarkMode && styles.whiteText, { marginLeft: 8 }]}>Terms of Service</Text>
              </View>
              <TouchableOpacity onPress={() => setTermsModalVisible(false)}>
                <X size={20} color={isDarkMode ? 'white' : '#1f2937'} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: Dimensions.get('window').height * 0.65 }}>
              <View style={styles.policyDateBadge}>
                <Text style={styles.policyDateText}>Effective: May 2026</Text>
              </View>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>1. Acceptance of Terms</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                By downloading, installing, or using Gramarise ("the App"), you agree to be bound by these Terms of Service. If you do not agree, please uninstall the app and discontinue use immediately.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>2. User Accounts</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                You must provide accurate, current information when registering. You are responsible for maintaining the confidentiality of your account credentials. One account per person; sharing accounts is prohibited. Users must be 18 years or older, or have parental consent.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>3. Marketplace Rules</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                Listings must be truthful and represent real products or job opportunities. Gramarise acts as a platform connector and is not responsible for transactions between users. Prohibited listings include illegal substances, counterfeit goods, and misleading price information.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>4. Community Conduct</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                Users must interact respectfully. Harassment, hate speech, misinformation, spam, and promotion of harmful agricultural practices are strictly prohibited. Violations may result in post removal, temporary suspension, or permanent account termination.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>5. Intellectual Property</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                All app content, design, logos, and features are owned by Gramarise. User-generated content (posts, photos, listings) remains owned by the user but grants Gramarise a non-exclusive license to display within the platform.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>6. AI & Crop Analysis Disclaimer</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                AI-powered crop disease analysis, soil recommendations, and weather forecasts are provided as guidance only. Gramarise is not liable for crop losses, financial decisions, or agricultural outcomes based on app recommendations. Always consult local agriculture experts for critical decisions.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>7. Limitation of Liability</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                Gramarise provides services "as is" without warranties of any kind. We are not liable for indirect, incidental, or consequential damages arising from app usage, marketplace transactions, or reliance on AI-generated insights.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>8. Termination</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                Gramarise reserves the right to suspend or terminate accounts that violate these terms. Users may delete their account at any time through the app settings. Upon termination, user data will be deleted within 30 days.
              </Text>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* MODAL: Community Guidelines (INLINE — no external link) */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <Modal animationType="slide" transparent visible={communityGuidelinesModalVisible} onRequestClose={() => setCommunityGuidelinesModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDarkMode && styles.darkModalContent]}>
            <View style={styles.modalHeader}>
              <View className="flex-row items-center">
                <Heart color="#16a34a" size={20} />
                <Text style={[styles.modalTitle, isDarkMode && styles.whiteText, { marginLeft: 8 }]}>Community Guidelines</Text>
              </View>
              <TouchableOpacity onPress={() => setCommunityGuidelinesModalVisible(false)}>
                <X size={20} color={isDarkMode ? 'white' : '#1f2937'} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: Dimensions.get('window').height * 0.65 }}>
              <View style={styles.policyDateBadge}>
                <Text style={styles.policyDateText}>Effective: May 2026</Text>
              </View>

              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight, { marginBottom: 14 }]}>
                Gramarise is a community built on respect, knowledge-sharing, and mutual support for rural farmers across India. Please follow these guidelines to keep our community safe and helpful.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>1. Be Respectful</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                Treat every farmer, buyer, and seller with dignity. Harassment, personal attacks, or discriminatory language based on caste, religion, gender, or region will not be tolerated and may result in an immediate ban.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>2. Share Accurate Information</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                Only share farming advice, crop tips, and product information that you know to be accurate. Spreading misinformation about pesticides, crop diseases, or government schemes can cause real harm to other farmers.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>3. Honest Marketplace Listings</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                All product and job listings must be genuine. Do not post fake listings, misleading prices, or fraudulent job offers. Sellers are responsible for accurately describing their goods, including condition, quantity, and location.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>4. No Spam or Promotions</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                Avoid posting repetitive promotional content, unsolicited advertisements, or links to external selling platforms in community discussions. Use the Marketplace section for buying and selling.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>5. Protect Privacy</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                Do not share another user's personal information such as phone numbers, addresses, or photos without their consent. Respect the privacy of fellow farmers in all interactions.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>6. Safe Agricultural Practices</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                Do not promote the use of banned pesticides, unsafe chemicals, or illegal farming methods. Recommendations should align with safe agricultural practices recognized by ICAR or state agriculture departments.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>7. Reporting Violations</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                If you see content that violates these guidelines, use the long-press "Report" option on posts or listings. Our moderation team reviews all reports within 24 hours. You may also email hasmithapranav@gmail.com for urgent concerns.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>8. Consequences</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                Violations of these guidelines may result in content removal, a temporary suspension (1–30 days), or permanent account termination depending on severity and frequency. Gramarise reserves final discretion in all moderation decisions.
              </Text>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* MODAL: Help Center */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <Modal animationType="slide" transparent visible={helpModalVisible} onRequestClose={() => setHelpModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDarkMode && styles.darkModalContent]}>
            <View style={styles.modalHeader}>
              <View className="flex-row items-center">
                <HelpCircle color="#2563eb" size={20} />
                <Text style={[styles.modalTitle, isDarkMode && styles.whiteText, { marginLeft: 8 }]}>Help Center</Text>
              </View>
              <TouchableOpacity onPress={() => setHelpModalVisible(false)}>
                <X size={20} color={isDarkMode ? 'white' : '#1f2937'} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: Dimensions.get('window').height * 0.65 }}>
              <Text style={[styles.faqSectionTitle, isDarkMode && styles.whiteText]}>Frequently Asked Questions</Text>

              {[
                { q: 'How do I add a crop to my Farm Calendar?', a: 'Go to the Dashboard → Tap "Farm Calendar" → Tap the "+" button → Fill in crop details including crop name, activity type, and date. You can track planting, watering, fertilizing, and harvest activities.' },
                { q: 'How does the XP reward system work?', a: 'You earn 1 XP for every ₹10 of margin profit recorded in the Crop Expense Manager. XP can be spent to unlock premium vocational courses in the Smart Academy section of your profile.' },
                { q: 'How do I post a product on the Marketplace?', a: 'Navigate to Marketplace → Tap "Sell Product" → Add photos, title, price, category, and description. Your listing will be visible to all users in your region.' },
                { q: 'Is the AI Crop Scanner accurate?', a: 'Our AI scanner uses advanced image recognition to identify common crop diseases with approximately 85-95% accuracy. However, always consult a local agricultural expert for critical decisions and treatment plans.' },
                { q: 'How do I change my profile photo?', a: 'On your Profile page, tap the camera icon on your avatar. You can choose to take a new photo or select one from your gallery. Images are automatically cropped and optimized.' },
                { q: 'Can I use Gramarise offline?', a: 'Some features like viewing saved bookmarks and cached weather data work offline. However, marketplace, community, and AI scanning features require an internet connection.' },
                { q: 'How do I report inappropriate content?', a: 'Long-press on any community post or marketplace listing and select "Report". Our moderation team reviews all reports within 24 hours.' },
                { q: 'How do I check government schemes for my area?', a: 'Go to Dashboard → Tap "Govt Schemes". The app automatically shows schemes relevant to your state and farming profile. You can filter by category and eligibility.' }
              ].map((faq, index) => (
                <View key={index} style={[styles.faqCard, isDarkMode && styles.darkInput]}>
                  <View className="flex-row items-start">
                    <View style={[styles.faqNumberBadge, { backgroundColor: accentColor + '20' }]}>
                      <Text style={[styles.faqNumber, { color: accentColor }]}>Q{index + 1}</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={[styles.faqQuestion, isDarkMode && styles.whiteText]}>{faq.q}</Text>
                      <Text style={[styles.faqAnswer, isDarkMode && styles.grayTextLight]}>{faq.a}</Text>
                    </View>
                  </View>
                </View>
              ))}

              <View style={[styles.helpContactCard, { borderColor: accentColor + '40' }]}>
                <Text style={[styles.helpContactTitle, isDarkMode && styles.whiteText]}>Still need help?</Text>
                <Text style={[styles.helpContactBody, isDarkMode && styles.grayTextLight]}>Our support team is available Monday–Saturday, 9 AM – 6 PM IST.</Text>
                <TouchableOpacity style={[styles.helpContactBtn, { backgroundColor: accentColor }]} onPress={handleContactSupport}>
                  <Mail size={14} color="white" />
                  <Text style={styles.helpContactBtnText}>Email Support Team</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* MODAL: About */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <Modal animationType="slide" transparent visible={aboutModalVisible} onRequestClose={() => setAboutModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDarkMode && styles.darkModalContent]}>
            <View style={styles.modalHeader}>
              <View className="flex-row items-center">
                <Info color="#16a34a" size={20} />
                <Text style={[styles.modalTitle, isDarkMode && styles.whiteText, { marginLeft: 8 }]}>About Gramarise</Text>
              </View>
              <TouchableOpacity onPress={() => setAboutModalVisible(false)}>
                <X size={20} color={isDarkMode ? 'white' : '#1f2937'} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: Dimensions.get('window').height * 0.65 }}>
              <View style={styles.aboutHeroSection}>
                <Text style={styles.aboutAppEmoji}>🌾</Text>
                <Text style={[styles.aboutAppName, isDarkMode && styles.whiteText]}>Gramarise</Text>
                <Text style={[styles.aboutAppTagline, isDarkMode && styles.grayTextLight]}>Empowering Rural India, One Farmer at a Time</Text>
                <View style={styles.aboutVersionBadge}>
                  <Text style={styles.aboutVersionText}>Version 1.0.0</Text>
                </View>
              </View>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>Our Mission</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                Gramarise is built to bridge the digital divide for rural Indian farmers. We provide AI-powered crop diagnostics, real-time weather intelligence, marketplace connectivity, government scheme discovery, and community knowledge sharing — all in one accessible platform.
              </Text>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>Key Features</Text>
              <View style={styles.aboutFeatureList}>
                {[
                  { emoji: '🔬', text: 'AI Crop Disease Scanner' },
                  { emoji: '🌦️', text: 'Hyperlocal Weather Alerts' },
                  { emoji: '🏪', text: 'Local Marketplace for Farmers' },
                  { emoji: '📊', text: 'Crop Expense & Profit Tracker' },
                  { emoji: '🗓️', text: 'Smart Farm Calendar' },
                  { emoji: '🐄', text: 'Livestock Health Care Guide' },
                  { emoji: '📜', text: 'Government Scheme Finder' },
                  { emoji: '🤝', text: 'Farmer Community Forum' },
                  { emoji: '🎓', text: 'Vocational Learning Academy' },
                  { emoji: '🆘', text: 'Emergency Helpline Directory' }
                ].map((feature, i) => (
                  <View key={i} style={[styles.aboutFeatureItem, isDarkMode && styles.darkInput]}>
                    <Text style={styles.aboutFeatureEmoji}>{feature.emoji}</Text>
                    <Text style={[styles.aboutFeatureText, isDarkMode && styles.whiteText]}>{feature.text}</Text>
                  </View>
                ))}
              </View>

              <Text style={[styles.policyHeading, isDarkMode && styles.whiteText]}>Acknowledgments</Text>
              <Text style={[styles.policyBody, isDarkMode && styles.grayTextLight]}>
                Built with React Native, Expo, Supabase, and modern AI services. Special thanks to the farming communities who provided invaluable feedback during development. Weather data powered by OpenWeather. Crop AI model trained on open agricultural datasets.
              </Text>

              <View style={styles.aboutFooterSection}>
                <Text style={[styles.aboutCopyright, isDarkMode && styles.grayTextLight]}>© 2026 Gramarise. All rights reserved.</Text>
                <Text style={[styles.aboutMadeWith, isDarkMode && styles.grayTextLight]}>Made with care for Farmers</Text>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  darkContainer: { backgroundColor: '#111827' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#4b5563', fontWeight: 'bold' },
  whiteText: { color: 'white' },
  grayTextLight: { color: '#9ca3af' },
  scrollView: { flex: 1 },

  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 12 : 48,
    paddingBottom: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6'
  },
  darkNavbar: { backgroundColor: '#1f2937', borderBottomColor: '#374151' },

  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    width: 72
  },
  backBtnText: { fontSize: 13, fontWeight: '600', color: '#1f2937', marginLeft: 2 },

  navCenter: { flexDirection: 'row', alignItems: 'center' },
  badgeIndicator: { width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  navTitle: { fontSize: 18, fontWeight: 'bold', color: '#1f2937' },

  profileCard: { margin: 20, padding: 20, backgroundColor: 'white', borderRadius: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  darkCard: { backgroundColor: '#1f2937', borderColor: '#374151', borderWidth: 1 },
  profileMain: { flexDirection: 'row', alignItems: 'center' },
  avatarWrapper: { position: 'relative' },
  avatarImg: { width: 84, height: 84, borderRadius: 42, borderWidth: 3 },
  avatarPlaceholder: { width: 84, height: 84, borderRadius: 42, borderWidth: 3, justifyContent: 'center', alignItems: 'center' },
  avatarLoader: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 42, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  avatarEditBtn: { position: 'absolute', bottom: 0, right: 0, width: 26, height: 26, borderRadius: 13, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'white' },
  profileBioDetails: { flex: 1, marginLeft: 16 },
  farmerName: { fontSize: 20, fontWeight: 'bold', color: '#1f2937' },
  inlineEditBtn: { marginLeft: 8, padding: 4 },
  usernameText: { fontSize: 13, color: '#6b7280', marginTop: 1 },

  metaInfoGrid: { borderTopWidth: 1, borderTopColor: '#f3f4f6', marginTop: 16, paddingTop: 6 },
  metaLabel: { fontSize: 13, color: '#6b7280', marginLeft: 8 },
  metaVal: { fontSize: 13, fontWeight: 'bold', color: '#1f2937' },

  editProfileFullBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: 12, paddingVertical: 10, marginTop: 16, gap: 6 },
  editProfileFullBtnText: { fontSize: 13, fontWeight: 'bold' },

  rewardCard: { marginHorizontal: 20, marginBottom: 20, padding: 20, backgroundColor: 'white', borderRadius: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  rewardTitle: { fontSize: 14, fontWeight: 'bold', color: '#6b7280', marginLeft: 8 },
  profitHeadline: { fontSize: 28, fontWeight: 'bold', color: '#1f2937', marginTop: 6 },
  profitSub: { fontSize: 11, color: '#9ca3af' },
  xpBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0fdf4', borderColor: '#bbf7d0', borderWidth: 1, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  xpText: { fontSize: 12, fontWeight: 'bold', color: '#16a34a', marginLeft: 4 },
  tierContainer: { marginTop: 15, marginBottom: 10 },
  tierName: { fontSize: 12, fontWeight: 'bold', color: '#ca8a04' },
  tierProgressText: { fontSize: 11, color: '#9ca3af' },
  progressBarBg: { height: 6, backgroundColor: '#f3f4f6', borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 3 },
  xpExplainText: { fontSize: 11, color: '#6b7280', lineHeight: 16, marginBottom: 4 },

  customCard: { marginHorizontal: 20, marginBottom: 20, padding: 20, backgroundColor: 'white', borderRadius: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  customTitle: { fontSize: 16, fontWeight: 'bold', color: '#1f2937', marginBottom: 15 },
  customLabel: { fontSize: 14, color: '#4b5563', fontWeight: '500', marginLeft: 8 },
  accentBtn: { width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center' },

  collapsibleCard: { marginHorizontal: 20, marginBottom: 14, backgroundColor: 'white', borderRadius: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2, overflow: 'hidden' },
  collapsibleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  collapsibleTitle: { fontSize: 16, fontWeight: 'bold', color: '#1f2937', marginLeft: 8 },
  collapsibleContent: { paddingHorizontal: 20, paddingBottom: 20 },

  subTabRow: { flexDirection: 'row', backgroundColor: '#f3f4f6', borderRadius: 12, padding: 4, marginBottom: 16 },
  subTabItem: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  subTabText: { fontSize: 11, color: '#6b7280' },

  historyListContainer: { marginBottom: 5 },
  emptyText: { textAlign: 'center', color: '#9ca3af', fontSize: 13, marginVertical: 20, paddingHorizontal: 10, lineHeight: 18 },
  historyItemCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 14, borderRadius: 18, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 3, elevation: 1, borderWidth: 1, borderColor: '#f3f4f6' },
  historyIconCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  historyTitleText: { fontSize: 14, fontWeight: 'bold', color: '#1f2937' },
  historySubText: { fontSize: 11, color: '#9ca3af', marginTop: 2 },
  harvestBadge: { fontSize: 10, fontStyle: 'italic', borderWidth: 1, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  unbookmarkBtn: { padding: 8 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: 'white', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  darkModalContent: { backgroundColor: '#1f2937' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#1f2937' },
  fieldLabel: { fontSize: 12, fontWeight: 'bold', color: '#6b7280', marginBottom: 6, textTransform: 'uppercase' },
  modalInput: { backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10, fontSize: 14, color: '#1f2937' },
  darkInput: { backgroundColor: '#111827', borderColor: '#374151', color: 'white' },
  saveBtn: { paddingVertical: 14, borderRadius: 14, alignItems: 'center', marginTop: 15 },
  saveBtnText: { color: 'white', fontWeight: 'bold', fontSize: 15 },

  prefixBox: { backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
  infoNote: { fontSize: 12, color: '#6b7280', lineHeight: 18, backgroundColor: '#f0fdf4', padding: 12, borderRadius: 10 },

  modalXPHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fdfbc8', padding: 12, borderRadius: 12, marginBottom: 15 },
  modalXPLabel: { fontSize: 13, fontWeight: 'bold', color: '#854d0e' },
  modalXPVal: { fontSize: 16, fontWeight: '900' },
  premiumCourseCard: { padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 12 },
  courseTitle: { fontSize: 14, fontWeight: 'bold', color: '#1f2937' },
  courseCategory: { fontSize: 11, color: '#6b7280', marginTop: 2 },
  watchBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 10, gap: 6, marginTop: 10 },
  watchBtnText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
  lockBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 10, gap: 6, marginTop: 10, borderWidth: 1, borderColor: '#ca8a04', backgroundColor: '#fefcbf' },
  lockBtnText: { color: '#ca8a04', fontSize: 12, fontWeight: 'bold' },

  sectionIconCircle: { width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center', marginRight: 2 },

  settingsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  darkSettingsRow: { borderBottomColor: '#374151' },
  settingsRowLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 },
  settingsIconBg: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  settingsRowTitle: { fontSize: 14, fontWeight: '600', color: '#1f2937' },
  settingsRowSub: { fontSize: 11, color: '#9ca3af', marginTop: 1 },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0fdf4', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 4 },
  verifiedText: { fontSize: 11, fontWeight: '600', color: '#16a34a' },

  notifRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  notifLabel: { fontSize: 14, color: '#4b5563', fontWeight: '500', marginLeft: 10 },

  dangerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#fef2f2' },

  policyDateBadge: { alignSelf: 'flex-start', backgroundColor: '#f3f4f6', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8, marginBottom: 16 },
  policyDateText: { fontSize: 11, fontWeight: '600', color: '#6b7280' },
  policyHeading: { fontSize: 15, fontWeight: 'bold', color: '#1f2937', marginTop: 16, marginBottom: 6 },
  policyBody: { fontSize: 13, color: '#4b5563', lineHeight: 20, marginBottom: 4 },

  faqSectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#1f2937', marginBottom: 14 },
  faqCard: { backgroundColor: '#f9fafb', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#f3f4f6' },
  faqNumberBadge: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  faqNumber: { fontSize: 12, fontWeight: 'bold' },
  faqQuestion: { fontSize: 14, fontWeight: 'bold', color: '#1f2937', marginBottom: 4 },
  faqAnswer: { fontSize: 12, color: '#6b7280', lineHeight: 18 },
  helpContactCard: { borderWidth: 1, borderRadius: 16, padding: 20, alignItems: 'center', marginTop: 10, marginBottom: 10 },
  helpContactTitle: { fontSize: 16, fontWeight: 'bold', color: '#1f2937', marginBottom: 4 },
  helpContactBody: { fontSize: 12, color: '#6b7280', textAlign: 'center', marginBottom: 14 },
  helpContactBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12, gap: 8 },
  helpContactBtnText: { color: 'white', fontSize: 13, fontWeight: 'bold' },

  aboutHeroSection: { alignItems: 'center', paddingVertical: 20, marginBottom: 6 },
  aboutAppEmoji: { fontSize: 48, marginBottom: 8 },
  aboutAppName: { fontSize: 28, fontWeight: 'bold', color: '#1f2937' },
  aboutAppTagline: { fontSize: 13, color: '#6b7280', marginTop: 4, textAlign: 'center' },
  aboutVersionBadge: { marginTop: 10, backgroundColor: '#f0fdf4', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },
  aboutVersionText: { fontSize: 12, fontWeight: '600', color: '#16a34a' },
  aboutFeatureList: { marginTop: 8, marginBottom: 8 },
  aboutFeatureItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9fafb', borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 6, borderWidth: 1, borderColor: '#f3f4f6' },
  aboutFeatureEmoji: { fontSize: 18, marginRight: 10, width: 28, textAlign: 'center' },
  aboutFeatureText: { fontSize: 13, fontWeight: '500', color: '#1f2937' },
  aboutFooterSection: { alignItems: 'center', paddingVertical: 20, marginTop: 10 },
  aboutCopyright: { fontSize: 12, color: '#9ca3af' },
  aboutMadeWith: { fontSize: 12, color: '#9ca3af', marginTop: 4 },

  footerBrand: { alignItems: 'center', paddingVertical: 30, paddingBottom: 40 },
  footerEmoji: { fontSize: 32, marginBottom: 6 },
  footerAppName: { fontSize: 18, fontWeight: 'bold', color: '#1f2937' },
  footerTagline: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  footerVersion: { fontSize: 11, color: '#d1d5db', marginTop: 6 }
});
