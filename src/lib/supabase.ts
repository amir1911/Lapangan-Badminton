import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const STORAGE_BUCKETS = {
  PAYMENT_PROOFS: 'payment-proofs',
  COURT_IMAGES: 'court-images',
  PROFILE_PHOTOS: 'profile-photos',
} as const;

let cachedClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey || serviceRoleKey.startsWith('YOUR_')) {
    throw new Error(
      'Konfigurasi Supabase Storage (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY) belum diatur di server.'
    );
  }

  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return cachedClient;
}
