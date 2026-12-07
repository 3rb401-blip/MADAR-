
import { createClient } from "@supabase/supabase-js";

// Browser applications must use only the Supabase publishable/anon key.
// Never place a service_role key in VITE_* variables or frontend code.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";

function hasValidSupabaseConfig(url: string, key: string): boolean {
  if (!url || !key || key.startsWith("YOUR_")) return false;

  try {
    const parsedUrl = new URL(url);
    return (
      parsedUrl.protocol === "https:" &&
      parsedUrl.hostname.endsWith(".supabase.co")
    );
  } catch {
    return false;
  }
}

export const isSupabaseConfigured = hasValidSupabaseConfig(
  supabaseUrl,
  supabaseKey
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
