-- FreshTrack Database Setup
-- Run these SQL commands in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create crates table
CREATE TABLE IF NOT EXISTS crates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  farmer_id TEXT NOT NULL,
  crop_type TEXT NOT NULL,
  description TEXT,
  weight DECIMAL(10,2),
  image_path TEXT,
  image_url TEXT,
  metadata JSONB DEFAULT '{}',
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create farmers table (optional, for future expansion)
CREATE TABLE IF NOT EXISTS farmers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  phone TEXT,
  location TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_crates_farmer_id ON crates(farmer_id);
CREATE INDEX IF NOT EXISTS idx_crates_status ON crates(status);
CREATE INDEX IF NOT EXISTS idx_crates_created_at ON crates(created_at);
CREATE INDEX IF NOT EXISTS idx_crates_crop_type ON crates(crop_type);

-- Enable Row Level Security (RLS)
ALTER TABLE crates ENABLE ROW LEVEL SECURITY;
ALTER TABLE farmers ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (adjust as needed)
-- For hackathon/demo purposes, allowing public access
-- In production, you would want more restrictive policies

CREATE POLICY "Public can read crates" ON crates
  FOR SELECT USING (true);

CREATE POLICY "Public can insert crates" ON crates
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Public can update crates" ON crates
  FOR UPDATE USING (true);

CREATE POLICY "Public can read farmers" ON farmers
  FOR SELECT USING (true);

CREATE POLICY "Public can insert farmers" ON farmers
  FOR INSERT WITH CHECK (true);

-- Create storage bucket for images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('crate-images', 'crate-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policy for public access
CREATE POLICY "Public can view crate images" ON storage.objects
  FOR SELECT USING (bucket_id = 'crate-images');

CREATE POLICY "Public can upload crate images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'crate-images');

-- Create trigger for updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_crates_updated_at 
  BEFORE UPDATE ON crates 
  FOR EACH ROW 
  EXECUTE PROCEDURE update_updated_at_column();