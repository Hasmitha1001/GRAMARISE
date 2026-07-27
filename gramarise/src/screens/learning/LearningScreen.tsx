import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, Linking, TextInput } from 'react-native';
import { ChevronLeft, Play, Bookmark, Search } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';

// Categorized courses with verified, working, educational YouTube video links
const COURSES_DATABASE = [
  { 
    id: '1', 
    title: 'Tailoring & Stitching Basics 🧵', 
    description: 'Learn how to measure, cut, and stitch clothing. Master the sewing machine to start a home tailoring business.', 
    duration: '2.5 hours', 
    category: 'Vocational Crafts', 
    video_url: 'https://www.youtube.com/watch?v=E7Cru5zVRHk' 
  },
  { 
    id: '2', 
    title: 'Modern Vegetable Planting Methods 🌿', 
    description: 'Step-by-step training on nursery management, organic vegetable sowing, and maximizing harvest yield.', 
    duration: '1.5 hours', 
    category: 'Agriculture', 
    video_url: 'https://www.youtube.com/watch?v=w77zPAtVTuI' 
  },
  { 
    id: '3', 
    title: 'Eyebrow Threading & Salon Basics 💈', 
    description: 'Master threading technique, facial hair grooming, and essential beauty parlor skills to run a salon.', 
    duration: '1 hour', 
    category: 'Beauty & Wellness', 
    video_url: 'https://www.youtube.com/watch?v=RXMyCbGQMdA' 
  },
  { 
    id: '4', 
    title: 'Handmade Silk Thread Bangle Making 💍', 
    description: 'Learn to wrap, design, and decorate traditional bangles for festivals and boutique sales.', 
    duration: '2 hours', 
    category: 'Cottage Industry', 
    video_url: 'https://www.youtube.com/watch?v=YQ1gmQLUVc4' 
  },
  { 
    id: '5', 
    title: 'Traditional Clay Pottery Making 🏺', 
    description: 'Beginner-friendly wheel throwing, centering clay, shaping, and clay curing techniques for pottery production.', 
    duration: '3 hours', 
    category: 'Vocational Crafts', 
    video_url: 'https://www.youtube.com/watch?v=PUAwDPUNyrs' 
  },
  { 
    id: '6', 
    title: 'Organic Pest Management 🐛', 
    description: 'Learn to identify pests and create homemade organic pest control sprays to protect your garden and farm crops.', 
    duration: '2 hours', 
    category: 'Agriculture', 
    video_url: 'https://www.youtube.com/watch?v=Zz5_LDk3gZo' 
  },
  { 
    id: '7', 
    title: 'Drip Irrigation Installation 💧', 
    description: 'How to layout pipes, calculate emitter spacing, and save up to 70% water for your fields.', 
    duration: '1.5 hours', 
    category: 'Agriculture', 
    video_url: 'https://www.youtube.com/watch?v=m7-s3yXyAFQ' 
  },
  { 
    id: '8', 
    title: 'Soil Enrichment & Composting Guide 🪱', 
    description: 'Simple methods to create rich organic vermicompost utilizing crop waste and worm bedding.', 
    duration: '3 hours', 
    category: 'Agriculture', 
    video_url: 'https://www.youtube.com/watch?v=qAggyakWyTU' 
  },
  { 
    id: '9', 
    title: 'Decorative Candle Making at Home 🕯️', 
    description: 'Learn to melt wax, add scents/colors, and package beautiful candles for local markets.', 
    duration: '1.5 hours', 
    category: 'Cottage Industry', 
    video_url: 'https://www.youtube.com/watch?v=-CE0gM3ja98' 
  },
  { 
    id: '10', 
    title: 'Natural Soap Making Business 🧼', 
    description: 'Cold-process soap making using natural oils, essential oils, and herbs for healthy skin care.', 
    duration: '2 hours', 
    category: 'Cottage Industry', 
    video_url: 'https://www.youtube.com/watch?v=_yrmFfdp3Lo' 
  },
  { 
    id: '11', 
    title: 'Embroidery Hand Designs 🪡', 
    description: 'Master hand embroidery stitches to design beautiful kurtis, sarees, and custom fabric craftwork.', 
    duration: '1.5 hours', 
    category: 'Vocational Crafts', 
    video_url: 'https://www.youtube.com/watch?v=14ALMp1E1do' 
  },
  { 
    id: '12', 
    title: 'Traditional Basket Weaving Art 🧺', 
    description: 'Step-by-step guide to weaving functional baskets and mats using flexible willow or straw materials.', 
    duration: '2 hours', 
    category: 'Vocational Crafts', 
    video_url: 'https://www.youtube.com/watch?v=3G-YYNgzeJE' 
  },
  { 
    id: '13', 
    title: 'Honey Bee Apiculture Guide 🐝', 
    description: 'Introduction to beehive management, harvesting fresh honey, and marketing organic honey products.', 
    duration: '2.5 hours', 
    category: 'Agriculture', 
    video_url: 'https://www.youtube.com/watch?v=YYf-9hq7ejU' 
  },
  { 
    id: '14', 
    title: 'Oyster Mushroom Cultivation 🍄', 
    description: 'Grow healthy edible mushrooms in small spaces using straw, bags, and basic humidity controls.', 
    duration: '2 hours', 
    category: 'Agriculture', 
    video_url: 'https://www.youtube.com/watch?v=wxbbpDPg4tc' 
  },
  { 
    id: '15', 
    title: 'Backyard Beekeeping Starter Guide 🍯', 
    description: 'Learn how to start a beekeeping colony in your backyard, feed bees, and extract organic honeycomb.', 
    duration: '2 hours', 
    category: 'Agriculture', 
    video_url: 'https://www.youtube.com/watch?v=FTyRr78JWjo' 
  },
  { 
    id: '16', 
    title: 'Crochet Basics for Beginners 🧶', 
    description: 'Learn basic crochet loops, chains, and single crochet to make blankets, sweaters, and coasters.', 
    duration: '1.5 hours', 
    category: 'Vocational Crafts', 
    video_url: 'https://www.youtube.com/watch?v=0ZuMGdpm8Vk' 
  },
  { 
    id: '17', 
    title: 'Modern Dairy Farming Setup 🐄', 
    description: 'Guidance on choosing livestock, nutrition management, milking hygiene, and modern dairy farm setup.', 
    duration: '3 hours', 
    category: 'Agriculture', 
    video_url: 'https://www.youtube.com/watch?v=vrvPaMs1K6M' 
  }
];

const CATEGORIES = ['All', 'Agriculture', 'Vocational Crafts', 'Cottage Industry', 'Beauty & Wellness'];

export default function LearningScreen({ navigation }: any) {
  const [courses, setCourses] = useState<any[]>(COURSES_DATABASE);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

  useEffect(() => {
    fetchDatabaseCourses();
  }, []);

  const fetchDatabaseCourses = async () => {
    setLoading(true);
    try {
      const { data: coursesData, error } = await supabase.from('learning_courses').select('*');
      if (error) throw error;

      if (coursesData && coursesData.length > 0) {
        const mapped = coursesData.map((c: any) => ({
          id: c.id,
          title: c.title,
          description: c.description,
          duration: c.duration,
          category: c.category,
          video_url: c.video_url || 'https://www.youtube.com/watch?v=E7Cru5zVRHk'
        }));
        const combined = [
          ...COURSES_DATABASE,
          ...mapped.filter((c: any) => !COURSES_DATABASE.some(cd => cd.title.toLowerCase() === c.title.toLowerCase()))
        ];
        setCourses(combined);
      } else {
        // Database is empty, auto-seed!
        const coursesToSeed = COURSES_DATABASE.map(({ id, ...rest }) => rest);
        const { data: seededData, error: seedError } = await supabase
          .from('learning_courses')
          .insert(coursesToSeed)
          .select();

        if (seedError) throw seedError;

        if (seededData && seededData.length > 0) {
          const mapped = seededData.map((c: any) => ({
            id: c.id,
            title: c.title,
            description: c.description,
            duration: c.duration,
            category: c.category,
            video_url: c.video_url
          }));
          const combined = [
            ...COURSES_DATABASE,
            ...mapped.filter((c: any) => !COURSES_DATABASE.some(cd => cd.title.toLowerCase() === c.title.toLowerCase()))
          ];
          setCourses(combined);
        }
      }
    } catch (e) {
      console.log("Supabase fetch/seeding failed, loading default local courses:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleWatch = (url: string) => {
    if (url) {
      Linking.openURL(url).catch((err) => console.error("Couldn't load page", err));
    }
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedIds(prev =>
      prev.includes(id) ? prev.filter(bid => bid !== id) : [...prev, id]
    );
  };

  const filteredCourses = courses.filter(course => {
    const matchesCategory = activeCategory === 'All' || course.category === activeCategory;
    const matchesSearch =
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBookmark = !showBookmarksOnly || bookmarkedIds.includes(course.id);
    return matchesCategory && matchesSearch && matchesBookmark;
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      {/* Header */}
      <View className="pt-12 pb-4 px-6 bg-white shadow-sm flex-row items-center justify-between z-10 border-b border-gray-100">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 -ml-2">
            <ChevronLeft color="#1f2937" size={24} />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-dark ml-2">Smart Academy</Text>
        </View>

        {/* Bookmarks Toggle */}
        <TouchableOpacity
          onPress={() => setShowBookmarksOnly(!showBookmarksOnly)}
          className={`px-3 py-1.5 rounded-full flex-row items-center border ${showBookmarksOnly ? 'bg-primary border-primary' : 'bg-white border-gray-200'}`}
        >
          <Bookmark size={14} color={showBookmarksOnly ? 'white' : '#6b7280'} />
          <Text className={`text-xs font-bold ml-1 ${showBookmarksOnly ? 'text-white' : 'text-gray-600'}`}>
            Saved
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search Input */}
      <View className="px-6 pt-4 pb-2 bg-white">
        <View className="flex-row items-center bg-gray-50 border border-gray-100 rounded-full px-4 py-2.5">
          <Search size={18} color="#9ca3af" />
          <TextInput
            placeholder="Search courses..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="flex-1 ml-3 text-dark font-medium text-sm py-0"
            placeholderTextColor="#9ca3af"
          />
        </View>
      </View>

      {/* Horizontal Category Slider */}
      <View className="bg-white border-b border-gray-100 py-3">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: 24, paddingRight: 16 }}>
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => {
                  setActiveCategory(cat);
                  setShowBookmarksOnly(false);
                }}
                className={`px-4 py-2 rounded-full mr-2.5 border ${isActive ? 'bg-primary border-primary' : 'bg-gray-50 border-gray-100'}`}
              >
                <Text className={`font-bold text-xs ${isActive ? 'text-white' : 'text-gray-600'}`}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Course List — key fix: use flex:1 on ScrollView so it actually scrolls */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 20, paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {loading ? (
          <ActivityIndicator size="large" color="#16a34a" style={{ marginTop: 40 }} />
        ) : filteredCourses.length === 0 ? (
          <View style={{ alignItems: 'center', justifyContent: 'center', marginTop: 80 }}>
            <Text style={{ color: '#9ca3af', fontSize: 14 }}>No courses found matching your selection.</Text>
          </View>
        ) : (
          filteredCourses.map((course) => {
            const isBookmarked = bookmarkedIds.includes(course.id);
            return (
              <View key={course.id} className="bg-white p-5 rounded-3xl mb-4 border border-gray-100 shadow-sm">
                {/* Category & Save Button */}
                <View className="flex-row justify-between items-center mb-2">
                  <View className="bg-green-50 px-2.5 py-1 rounded-lg">
                    <Text className="text-primary text-[10px] font-extrabold uppercase tracking-wider">{course.category}</Text>
                  </View>
                  <TouchableOpacity onPress={() => toggleBookmark(course.id)} className="p-1">
                    <Bookmark color={isBookmarked ? '#16a34a' : '#d1d5db'} fill={isBookmarked ? '#16a34a' : 'none'} size={20} />
                  </TouchableOpacity>
                </View>

                {/* Title & Description */}
                <Text className="font-bold text-lg text-dark mb-1">{course.title}</Text>
                <Text className="text-gray-500 text-xs leading-relaxed mb-4">{course.description}</Text>

                {/* Footer */}
                <View className="flex-row justify-between items-center border-t border-gray-50 pt-3">
                  <Text className="text-gray-400 text-xs font-semibold">{course.duration}</Text>

                  <TouchableOpacity
                    onPress={() => handleWatch(course.video_url)}
                    className="bg-primary px-4 py-2.5 rounded-xl flex-row items-center shadow-sm shadow-green-100"
                  >
                    <Play color="white" size={10} fill="white" />
                    <Text className="text-white text-xs font-bold ml-1.5">Watch on YouTube</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
