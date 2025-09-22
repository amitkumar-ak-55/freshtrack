-- Quick Fix for RLS Issues + Add Test Data
-- Run this in your Supabase SQL Editor to fix sync issues

-- First, let's disable RLS temporarily for testing
ALTER TABLE crates DISABLE ROW LEVEL SECURITY;
ALTER TABLE farmers DISABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public can read crates" ON crates;
DROP POLICY IF EXISTS "Public can insert crates" ON crates;
DROP POLICY IF EXISTS "Public can update crates" ON crates;
DROP POLICY IF EXISTS "Public can read farmers" ON farmers;
DROP POLICY IF EXISTS "Public can insert farmers" ON farmers;
DROP POLICY IF EXISTS "Public can view crate images" ON storage.objects;
DROP POLICY IF EXISTS "Public can upload crate images" ON storage.objects;

-- Re-enable RLS with simpler policies
ALTER TABLE crates ENABLE ROW LEVEL SECURITY;
ALTER TABLE farmers ENABLE ROW LEVEL SECURITY;

-- Create simple public access policies
CREATE POLICY "Allow all operations on crates" ON crates
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on farmers" ON farmers
  FOR ALL USING (true) WITH CHECK (true);

-- Ensure storage bucket exists and is public
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
VALUES ('crate-images', 'crate-images', true, 10485760, ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET 
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

-- Create storage policies for public access
CREATE POLICY "Allow public uploads to crate-images" ON storage.objects
  FOR ALL USING (bucket_id = 'crate-images') WITH CHECK (bucket_id = 'crate-images');

-- Add some test data for demo purposes
INSERT INTO farmers (id, name, phone, location, metadata) VALUES
  ('farmer-1', 'Rajesh Kumar', '+91-9876543210', 'Village Rampur, District Khurda, Odisha', '{"verified": true, "registration_date": "2024-01-15"}'),
  ('farmer-2', 'Priya Sahu', '+91-8765432109', 'Village Chandaka, District Khurda, Odisha', '{"verified": true, "registration_date": "2024-02-20"}'),
  ('farmer-3', 'Manoj Panda', '+91-7654321098', 'Village Jatani, District Khurda, Odisha', '{"verified": true, "registration_date": "2024-03-10"}')
ON CONFLICT (id) DO NOTHING;

-- Add some test crates for demo purposes
INSERT INTO crates (id, farmer_id, crop_type, description, weight, image_url, metadata, status, created_at) VALUES
  ('demo-crate-1', 'farmer-1', 'Tomatoes', 'Fresh Red Tomatoes - Premium Quality', 25.50, 'https://images.unsplash.com/photo-1546470427-e75e18d93b54?w=400', '{"harvest_date": "2024-09-15", "variety": "Roma", "organic": true}', 'Synced', '2024-09-15T08:30:00Z'),
  ('demo-crate-2', 'farmer-2', 'Rice', 'Fresh Basmati Rice - Aromatic Long Grain', 50.00, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400', '{"harvest_date": "2024-09-10", "variety": "Basmati", "organic": false}', 'Synced', '2024-09-16T10:15:00Z'),
  ('demo-crate-3', 'farmer-3', 'Potatoes', 'Fresh Potatoes - High Quality', 30.75, 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400', '{"harvest_date": "2024-09-12", "variety": "Red", "organic": true}', 'Synced', '2024-09-17T14:20:00Z'),
  ('demo-crate-4', 'farmer-1', 'Onions', 'Fresh Red Onions - Farm Fresh', 20.00, 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400', '{"harvest_date": "2024-09-14", "variety": "Red", "organic": false}', 'Synced', '2024-09-18T09:45:00Z'),
  ('demo-crate-5', 'farmer-2', 'Carrots', 'Fresh Carrots - Sweet and Crisp', 15.25, 'https://images.unsplash.com/photo-1582515073490-39981397c445?w=400', '{"harvest_date": "2024-09-13", "variety": "Orange", "organic": true}', 'Synced', '2024-09-19T11:30:00Z'),
  ('demo-crate-6', 'farmer-3', 'Spinach', 'Fresh Green Spinach - Nutritious Leafy Greens', 8.50, 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400', '{"harvest_date": "2024-09-16", "variety": "Baby Spinach", "organic": true}', 'Synced', '2024-09-20T07:00:00Z'),
  ('demo-crate-7', 'farmer-1', 'Cauliflower', 'Fresh White Cauliflower - Premium Grade', 12.00, 'https://images.unsplash.com/photo-1568584711271-55a29d82c292?w=400', '{"harvest_date": "2024-09-17", "variety": "Snowball", "organic": false}', 'Synced', '2024-09-21T13:15:00Z'),
  ('demo-crate-8', 'farmer-2', 'Cabbage', 'Fresh Green Cabbage - Crisp and Fresh', 18.75, 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=400', '{"harvest_date": "2024-09-18", "variety": "Green", "organic": true}', 'Synced', '2024-09-21T16:45:00Z')
ON CONFLICT (id) DO NOTHING;

-- Verify the setup
SELECT 'Setup completed successfully!' as message;
SELECT COUNT(*) as total_farmers FROM farmers;
SELECT COUNT(*) as total_crates FROM crates;
SELECT name, public FROM storage.buckets WHERE id = 'crate-images';