
import { createClient } from "@supabase/supabase-js";

// Browser applications must use publishable/anon keys only.
// Never expose service_role or secret keys in frontend code.

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";

const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  "";

function isSecretKey(key: string): boolean {
  if (
    key.startsWith("sb_secret_") ||
    key.startsWith("YOUR_")
  ) {
    return true;
  }

  // Legacy JWT keys can contain the service_role claim.
  try {
    const parts = key.split(".");
    if (parts.length !== 3) return false;

    const payload = parts[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const decoded = JSON.parse(atob(payload));

    return decoded.role === "service_role";
  } catch {
    return false;
  }
}

function hasValidSupabaseConfig(
  url: string,
  key: string
): boolean {
  if (!url || !key || isSecretKey(key)) return false;

  try {
    const parsedUrl = new URL(url);

    const secure =
      parsedUrl.protocol === "https:";

    const localDevelopment =
      parsedUrl.protocol === "http:" &&
      (parsedUrl.hostname === "localhost" ||
        parsedUrl.hostname === "127.0.0.1");

    if (!secure && !localDevelopment) return false;

    if (
      parsedUrl.username ||
      parsedUrl.password ||
      parsedUrl.search ||
      parsedUrl.hash
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export const isSupabaseConfigured =
  hasValidSupabaseConfig(supabaseUrl, supabaseKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
