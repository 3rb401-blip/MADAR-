
import { createClient } from "@supabase/supabase-js";

// Public Supabase project configuration
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL?.trim() ||
  "https://fzlwdujhsnlqsedhnmqt.supabase.co";

const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  "sb_publishable_tuWSVCnLuQvaS_bWfUUC5g__Ryn7eqv";

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseKey
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseKey!)
  : null;
