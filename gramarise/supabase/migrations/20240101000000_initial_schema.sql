-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing triggers, functions and tables if running migration again
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP TABLE IF EXISTS comments, marketplace_jobs, marketplace_products, community_posts, crop_scans, soil_reports, schemes, emergency_contacts, learning_courses, notifications, weather_logs, ai_reports, profiles CASCADE;


-- Function to update the updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Profiles Table
CREATE TABLE profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT,
    mobile_number TEXT,
    role TEXT DEFAULT 'farmer',
    village TEXT,
    district TEXT,
    state TEXT,
    preferred_language TEXT,
    crops_grown TEXT[],
    land_size NUMERIC,
    farming_type TEXT,
    achievements TEXT[],
    profile_completion_percentage INTEGER DEFAULT 0,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON profiles FOR UPDATE USING (auth.uid() = id);

-- Trigger to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, mobile_number, village, district, state, preferred_language, role)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'mobile_number',
    NEW.raw_user_meta_data->>'village',
    NEW.raw_user_meta_data->>'district',
    NEW.raw_user_meta_data->>'state',
    NEW.raw_user_meta_data->>'preferred_language',
    COALESCE(NEW.raw_user_meta_data->>'role', 'farmer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. Marketplace Jobs
CREATE TABLE marketplace_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    wage NUMERIC,
    salary NUMERIC,
    duration TEXT,
    location TEXT,
    whatsapp_number TEXT,
    status TEXT DEFAULT 'active',
    verified BOOLEAN DEFAULT false,
    ratings NUMERIC DEFAULT 0,
    posted_by UUID REFERENCES profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER update_marketplace_jobs_updated_at BEFORE UPDATE ON marketplace_jobs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
ALTER TABLE marketplace_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Jobs are viewable by everyone." ON marketplace_jobs FOR SELECT USING (true);
CREATE POLICY "Users can insert jobs." ON marketplace_jobs FOR INSERT WITH CHECK (auth.uid() = posted_by);
CREATE POLICY "Users can update own jobs." ON marketplace_jobs FOR UPDATE USING (auth.uid() = posted_by);
CREATE POLICY "Users can delete own jobs." ON marketplace_jobs FOR DELETE USING (auth.uid() = posted_by);

-- 3. Marketplace Products
CREATE TABLE marketplace_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    category TEXT,
    price NUMERIC,
    rental_price NUMERIC,
    quantity NUMERIC,
    images TEXT[],
    location TEXT,
    whatsapp_number TEXT,
    verified BOOLEAN DEFAULT false,
    ratings NUMERIC DEFAULT 0,
    seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER update_marketplace_products_updated_at BEFORE UPDATE ON marketplace_products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
ALTER TABLE marketplace_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Products are viewable by everyone." ON marketplace_products FOR SELECT USING (true);
CREATE POLICY "Users can insert products." ON marketplace_products FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "Users can update own products." ON marketplace_products FOR UPDATE USING (auth.uid() = seller_id);
CREATE POLICY "Users can delete own products." ON marketplace_products FOR DELETE USING (auth.uid() = seller_id);

-- 4. Community Posts
CREATE TABLE community_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content TEXT,
    category TEXT,
    image_url TEXT,
    video_url TEXT,
    likes_count INTEGER DEFAULT 0,
    reports_count INTEGER DEFAULT 0,
    author_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER update_community_posts_updated_at BEFORE UPDATE ON community_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Posts viewable by everyone." ON community_posts FOR SELECT USING (true);
CREATE POLICY "Users can insert posts." ON community_posts FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Users can update own posts." ON community_posts FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "Users can delete own posts." ON community_posts FOR DELETE USING (auth.uid() = author_id);

-- 5. Comments
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID REFERENCES community_posts(id) ON DELETE CASCADE,
    author_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Comments viewable by everyone." ON comments FOR SELECT USING (true);
CREATE POLICY "Users can insert comments." ON comments FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Users can update own comments." ON comments FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "Users can delete own comments." ON comments FOR DELETE USING (auth.uid() = author_id);

-- 6. Crop Scans
CREATE TABLE crop_scans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    image_url TEXT,
    disease_name TEXT,
    treatment TEXT,
    organic_remedy TEXT,
    fertilizer_recommendation TEXT,
    prevention TEXT,
    scan_history JSONB,
    confidence NUMERIC,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER update_crop_scans_updated_at BEFORE UPDATE ON crop_scans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
ALTER TABLE crop_scans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own scans." ON crop_scans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own scans." ON crop_scans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own scans." ON crop_scans FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own scans." ON crop_scans FOR DELETE USING (auth.uid() = user_id);

-- 7. Soil Reports
CREATE TABLE soil_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    soil_type TEXT,
    ph NUMERIC,
    nitrogen NUMERIC,
    phosphorus NUMERIC,
    potassium NUMERIC,
    humidity NUMERIC,
    rainfall NUMERIC,
    crop_suitability_score NUMERIC,
    ai_recommendation TEXT,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER update_soil_reports_updated_at BEFORE UPDATE ON soil_reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
ALTER TABLE soil_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own soil reports." ON soil_reports FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own soil reports." ON soil_reports FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own soil reports." ON soil_reports FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own soil reports." ON soil_reports FOR DELETE USING (auth.uid() = user_id);

-- 8. Schemes
CREATE TABLE schemes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    benefits TEXT,
    eligibility TEXT,
    documents TEXT,
    deadline TEXT,
    url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER update_schemes_updated_at BEFORE UPDATE ON schemes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
ALTER TABLE schemes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Schemes viewable by everyone." ON schemes FOR SELECT USING (true);
CREATE POLICY "Anyone can insert schemes." ON schemes FOR INSERT WITH CHECK (true);

-- 9. Emergency Contacts
CREATE TABLE emergency_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    contact_name TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER update_emergency_contacts_updated_at BEFORE UPDATE ON emergency_contacts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own emergency contacts." ON emergency_contacts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own emergency contacts." ON emergency_contacts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own emergency contacts." ON emergency_contacts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own emergency contacts." ON emergency_contacts FOR DELETE USING (auth.uid() = user_id);

-- 10. Learning Courses
CREATE TABLE learning_courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    video_url TEXT,
    thumbnail TEXT,
    instructor TEXT,
    duration TEXT,
    rating NUMERIC DEFAULT 0,
    language TEXT,
    category TEXT,
    certificate_available BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER update_learning_courses_updated_at BEFORE UPDATE ON learning_courses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
ALTER TABLE learning_courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Courses viewable by everyone." ON learning_courses FOR SELECT USING (true);
CREATE POLICY "Anyone can insert learning courses." ON learning_courses FOR INSERT WITH CHECK (true);

-- 11. Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT,
    type TEXT,
    action_url TEXT,
    read_status BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER update_notifications_updated_at BEFORE UPDATE ON notifications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own notifications." ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications." ON notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own notifications." ON notifications FOR DELETE USING (auth.uid() = user_id);

-- 12. Weather Logs
CREATE TABLE weather_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    village TEXT NOT NULL,
    temp NUMERIC,
    condition TEXT,
    date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER update_weather_logs_updated_at BEFORE UPDATE ON weather_logs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
ALTER TABLE weather_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Weather viewable by everyone." ON weather_logs FOR SELECT USING (true);

-- 13. AI Reports
CREATE TABLE ai_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    query TEXT,
    response TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER update_ai_reports_updated_at BEFORE UPDATE ON ai_reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
ALTER TABLE ai_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own AI reports." ON ai_reports FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own AI reports." ON ai_reports FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own AI reports." ON ai_reports FOR DELETE USING (auth.uid() = user_id);

-- Storage Buckets Setup
INSERT INTO storage.buckets (id, name, public) VALUES 
('profile-images', 'profile-images', true),
('crop-images', 'crop-images', true),
('marketplace-images', 'marketplace-images', true),
('documents', 'documents', true)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS Policies
-- profile-images
CREATE POLICY "Profile images are publicly accessible." ON storage.objects FOR SELECT USING (bucket_id = 'profile-images');
CREATE POLICY "Users can upload their own profile image." ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'profile-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- crop-images
CREATE POLICY "Crop images are publicly accessible." ON storage.objects FOR SELECT USING (bucket_id = 'crop-images');
CREATE POLICY "Users can upload crop images." ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'crop-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- marketplace-images
CREATE POLICY "Marketplace images are publicly accessible." ON storage.objects FOR SELECT USING (bucket_id = 'marketplace-images');
CREATE POLICY "Users can upload marketplace images." ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'marketplace-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- documents
CREATE POLICY "Documents are publicly accessible." ON storage.objects FOR SELECT USING (bucket_id = 'documents');
CREATE POLICY "Users can upload documents." ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);
