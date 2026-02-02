import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = !!(supabaseUrl && supabaseKey && 
  supabaseUrl !== 'https://your-project.supabase.co');

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseKey)
  : null as any;

// Helper types for database tables
export type Profile = {
  id: string;
  email: string;
  username: string;
  avatar: string | null;
  balance: number;
  total_earned: number;
  created_at: string;
  updated_at: string;
};

export type DbContent = {
  id: string;
  seller_id: string;
  seller_name: string;
  seller_avatar: string | null;
  title: string;
  description: string;
  file_name: string;
  file_size: number;
  file_type: string;
  price: number;
  original_price: number;
  hosting_months: number;
  total_copies: number;
  sold_copies: number;
  status: 'active' | 'sold_out' | 'expired' | 'disabled';
  access_key: string;
  allowed_ips: string[];
  created_at: string;
  expires_at: string;
  downloads: number;
};

export type DbOrder = {
  id: string;
  content_id: string;
  content_title: string;
  buyer_id: string;
  buyer_email: string;
  seller_id: string;
  price: number;
  commission: number;
  seller_income: number;
  payment_method: 'alipay' | 'wechat';
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  access_key: string;
  buyer_ip: string;
  created_at: string;
  paid_at: string | null;
};

export type DbPurchase = {
  id: string;
  order_id: string;
  content_id: string;
  content_title: string;
  file_name: string;
  file_size: number;
  file_type: string;
  price: number;
  access_key: string;
  buyer_ip: string;
  download_count: number;
  last_download_at: string | null;
  purchased_at: string;
  expires_at: string;
  buyer_id: string;
};

export type DbSale = {
  id: string;
  order_id: string;
  content_id: string;
  content_title: string;
  buyer_email: string;
  price: number;
  commission: number;
  net_income: number;
  sold_at: string;
  seller_id: string;
};
