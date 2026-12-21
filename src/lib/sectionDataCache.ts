import { supabase } from "./supabase";

type CatalogSnapshot = { categories: any[]; stones: any[]; listings: any[] };
type TraderSnapshot = { profiles: any[]; listings: any[] };
const CACHE_TTL = 45_000;
let catalogCache: { value: CatalogSnapshot; at: number } | null = null;
let catalogFlight: Promise<CatalogSnapshot> | null = null;
let traderCache: { value: TraderSnapshot; at: number } | null = null;
let traderFlight: Promise<TraderSnapshot> | null = null;

export function getCatalogSnapshot(): Promise<CatalogSnapshot> {
  if (!supabase) return Promise.reject(new Error("Database connection unavailable"));
  if (catalogCache && Date.now() - catalogCache.at < CACHE_TTL) return Promise.resolve(catalogCache.value);
  if (catalogFlight) return catalogFlight;
  catalogFlight = (async () => {
    const [categoryResult, stoneResult] = await Promise.all([
      supabase.from("hf_categories").select("id,name_ar,name_en").eq("is_active", true).order("sort_order"),
      supabase.from("hf_stone_types").select("id,category_id,name_ar,name_en,slug,origin_country,description_ar,image_url,finishes,specs").eq("is_active", true).order("name_ar"),
    ]);
    if (categoryResult.error || stoneResult.error) throw categoryResult.error || stoneResult.error;
    const listings: any[] = [];
    const pageSize = 500;
    for (let from = 0; ; from += pageSize) {
      const { data, error } = await supabase.from("hf_listings")
        .select("id,stone_type_id,seller_id,title,material_name,material_type,color,pattern,origin,grade,description,finish,dimensions,thickness_cm,image_url,image_urls,video_urls,availability,price,currency,unit,quantity")
        .eq("status", "active").order("id").range(from, from + pageSize - 1);
      if (error) throw error;
      const page = data ?? [];
      listings.push(...page);
      if (page.length < pageSize) break;
    }
    const value = { categories: categoryResult.data ?? [], stones: stoneResult.data ?? [], listings };
    catalogCache = { value, at: Date.now() };
    return value;
  })().finally(() => { catalogFlight = null; });
  return catalogFlight;
}

export function getTraderSnapshot(): Promise<TraderSnapshot> {
  if (!supabase) return Promise.reject(new Error("Database connection unavailable"));
  if (traderCache && Date.now() - traderCache.at < CACHE_TTL) return Promise.resolve(traderCache.value);
  if (traderFlight) return traderFlight;
  traderFlight = (async () => {
    const [profiles, listings] = await Promise.all([
      supabase.from("hf_public_profiles").select("user_id,full_name,avatar_url,bio,city,governorate,account_type,business_name,business_description,business_logo_url,is_verified").eq("account_type", "trader"),
      supabase.from("hf_listings").select("seller_id").eq("status", "active"),
    ]);
    if (profiles.error || listings.error) throw profiles.error || listings.error;
    const value = { profiles: profiles.data ?? [], listings: listings.data ?? [] };
    traderCache = { value, at: Date.now() };
    return value;
  })().finally(() => { traderFlight = null; });
  return traderFlight;
}

export function prefetchPublicSections(): void {
  if (!supabase) return;
  void getCatalogSnapshot().catch((error) => console.warn("MADAR catalog prefetch:", error));
  void getTraderSnapshot().catch((error) => console.warn("MADAR trader prefetch:", error));
}
