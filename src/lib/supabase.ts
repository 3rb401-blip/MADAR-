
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

// Bound Supabase requests so a stalled network cannot leave data screens loading forever.
async function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const requestUrl = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
  const isStorageUpload = /\/storage\/v1\/object\//.test(requestUrl) && ["POST", "PUT"].includes(method);
  const timeoutMs = isStorageUpload ? 120_000 : 20_000;
  const controller = new AbortController();
  const upstreamSignal = init?.signal ?? (input instanceof Request ? input.signal : undefined);
  let timedOut = false;
  const abortFromUpstream = () => controller.abort(upstreamSignal?.reason);
  if (upstreamSignal?.aborted) abortFromUpstream();
  else upstreamSignal?.addEventListener("abort", abortFromUpstream, { once: true });
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort(new DOMException("MADAR request timed out", "TimeoutError"));
  }, timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch (error) {
    if (timedOut) throw new Error("MADAR request timed out after " + Math.round(timeoutMs / 1000) + " seconds");
    throw error;
  } finally {
    clearTimeout(timeoutId);
    upstreamSignal?.removeEventListener("abort", abortFromUpstream);
  }
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      global: {
        fetch: fetchWithTimeout,
      },
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
