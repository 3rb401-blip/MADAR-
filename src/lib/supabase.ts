
import { createClient } from "@supabase/supabase-js";

// Frontend applications must use a publishable key or legacy anon key.
// Never expose a service_role or secret key in browser code.

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";

const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  "";

function hasValidSupabaseConfig(
  url: string,
  key: string
): boolean {
  if (!url || !key) return false;

  // Reject placeholders and secret keys.
  if (
    key.startsWith("YOUR_") ||
    key.startsWith("sb_secret_")
  ) {
    return false;
  }

  try {
    const parsedUrl = new URL(url);

    const isSecure = parsedUrl.protocol === "https:";

    const isLocalDevelopment =
      parsedUrl.protocol === "http:" &&
      (parsedUrl.hostname === "localhost" ||
        parsedUrl.hostname === "127.0.0.1");

    if (!isSecure && !isLocalDevelopment) {
      return false;
    }

    // Reject URLs containing credentials or query parameters.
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
