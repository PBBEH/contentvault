-- Supabase Schema for ContentVault
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  username TEXT NOT NULL,
  avatar TEXT,
  balance DECIMAL(10,2) DEFAULT 0,
  total_earned DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Contents table
CREATE TABLE contents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  seller_name TEXT NOT NULL,
  seller_avatar TEXT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  file_type TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2) NOT NULL,
  hosting_months INTEGER NOT NULL CHECK (hosting_months IN (1, 3, 6, 12)),
  total_copies INTEGER NOT NULL,
  sold_copies INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'sold_out', 'expired', 'disabled')),
  access_key TEXT NOT NULL,
  allowed_ips TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  downloads INTEGER DEFAULT 0
);

-- Orders table
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  content_id UUID REFERENCES contents(id) ON DELETE CASCADE NOT NULL,
  content_title TEXT NOT NULL,
  buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  buyer_email TEXT NOT NULL,
  seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  commission DECIMAL(10,2) NOT NULL,
  seller_income DECIMAL(10,2) NOT NULL,
  payment_method TEXT DEFAULT 'alipay' CHECK (payment_method IN ('alipay', 'wechat')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  access_key TEXT NOT NULL,
  buyer_ip TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  paid_at TIMESTAMP WITH TIME ZONE
);

-- Purchases table
CREATE TABLE purchases (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id TEXT REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  content_id UUID REFERENCES contents(id) ON DELETE CASCADE NOT NULL,
  content_title TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  file_type TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  access_key TEXT NOT NULL,
  buyer_ip TEXT NOT NULL,
  download_count INTEGER DEFAULT 0,
  last_download_at TIMESTAMP WITH TIME ZONE,
  purchased_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL
);

-- Sales table
CREATE TABLE sales (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id TEXT REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  content_id UUID REFERENCES contents(id) ON DELETE CASCADE NOT NULL,
  content_title TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  commission DECIMAL(10,2) NOT NULL,
  net_income DECIMAL(10,2) NOT NULL,
  sold_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL
);

-- Indexes for better performance
CREATE INDEX idx_contents_seller ON contents(seller_id);
CREATE INDEX idx_contents_status ON contents(status);
CREATE INDEX idx_orders_buyer ON orders(buyer_id);
CREATE INDEX idx_orders_seller ON orders(seller_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_purchases_buyer ON purchases(buyer_id);
CREATE INDEX idx_sales_seller ON sales(seller_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE contents ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

-- Profiles RLS policies
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- Contents RLS policies
CREATE POLICY "Contents are viewable by everyone"
  ON contents FOR SELECT USING (true);

CREATE POLICY "Users can insert own contents"
  ON contents FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Users can update own contents"
  ON contents FOR UPDATE USING (auth.uid() = seller_id);

CREATE POLICY "Users can delete own contents"
  ON contents FOR DELETE USING (auth.uid() = seller_id);

-- Orders RLS policies
CREATE POLICY "Users can view their own orders"
  ON orders FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Users can create orders"
  ON orders FOR INSERT WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Users can update their own orders"
  ON orders FOR UPDATE USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- Purchases RLS policies
CREATE POLICY "Users can view their own purchases"
  ON purchases FOR SELECT USING (auth.uid() = buyer_id);

CREATE POLICY "System can insert purchases"
  ON purchases FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their own purchases"
  ON purchases FOR UPDATE USING (auth.uid() = buyer_id);

-- Sales RLS policies
CREATE POLICY "Users can view their own sales"
  ON sales FOR SELECT USING (auth.uid() = seller_id);

CREATE POLICY "System can insert sales"
  ON sales FOR INSERT WITH CHECK (true);

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, username, avatar)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    'https://api.dicebear.com/7.x/avataaars/svg?seed=' || NEW.id
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
