import { useEffect, useState } from "react";
import { ArrowLeft, ShoppingBag, UserRound, BadgeCheck } from "lucide-react";
import { supabase } from "../lib/supabase";

type Language = "AR" | "EN";
type Props = { language: Language; isTrader: boolean; isAuthenticated: boolean; authReady: boolean; onBrowse: () => void; onRegister: () => void; onTraderListings: () => void; onAccount: () => void; onProfile: (id: string) => void };
type Listing = {
  id: number; stone_type_id: number; seller_id: string | null; title: string; finish: string | null;
  dimensions: string | null; image_url: string | null; availability: string | null;
  price: number | string | null; currency: string | null; unit: string | null;
};
type StoneInfo = { id: number; name_ar: string; name_en: string | null; image_url: string | null };
type PublicProfile = { user_id: string; full_name: string | null; avatar_url: string | null; business_name: string | null; is_verified: boolean | null };

function priceLabel(item: Listing, language: Language) {
  if (item.price === null || !Number.isFinite(Number(item.price))) return language === "AR" ? "السعر عند التواصل" : "Contact for price";
  try {
    const value = new Intl.NumberFormat(language === "AR" ? "ar-EG" : "en-US", {
      style: "currency", currency: item.currency || "EGP", maximumFractionDigits: 2,
    }).format(Number(item.price));
    return item.unit ? value + " / " + item.unit : value;
  } catch {
    return String(item.price) + " " + (item.currency || "EGP");
  }
}

export default function MarketHighlights({ language, isTrader, isAuthenticated, authReady, onBrowse, onRegister, onTraderListings, onAccount, onProfile }: Props) {
  const isArabic = language === "AR";
  const [listings, setListings] = useState<Listing[]>([]);
  const [stones, setStones] = useState<Record<number, StoneInfo>>({});
  const [profiles, setProfiles] = useState<Record<string, PublicProfile>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) { setLoading(false); return; }
      const { data, error } = await supabase
        .from("hf_listings")
        .select("id,stone_type_id,seller_id,title,finish,dimensions,image_url,availability,price,currency,unit")
        .eq("status", "active")
        .order("id", { ascending: false })
        .limit(6);
      if (!active) return;
      if (error || !data?.length) { setListings([]); setLoading(false); return; }
      const rows = data as Listing[];
      const ids = Array.from(new Set(rows.map((row) => row.stone_type_id)));
      const sellerIds = Array.from(new Set(rows.map((row) => row.seller_id).filter((id): id is string => Boolean(id))));
      const { data: stoneRows } = await supabase.from("hf_stone_types").select("id,name_ar,name_en,image_url").in("id", ids);
      let profileRows: PublicProfile[] = [];
      if (sellerIds.length) {
        const { data } = await supabase.from("hf_public_profiles").select("user_id,full_name,avatar_url,business_name,is_verified").in("user_id", sellerIds);
        profileRows = (data ?? []) as PublicProfile[];
      }
      if (!active) return;
      const stoneLookup: Record<number, StoneInfo> = {};
      (stoneRows ?? []).forEach((item) => { stoneLookup[item.id] = item as StoneInfo; });
      const profileLookup: Record<string, PublicProfile> = {};
      profileRows.forEach((item) => { profileLookup[item.user_id] = item; });
      setStones(stoneLookup); setProfiles(profileLookup); setListings(rows); setLoading(false);
    }
    void load();
    return () => { active = false; };
  }, []);

  return (
    <section className="market-highlights" aria-labelledby="market-highlights-title">
      <div className="market-highlights-heading">
        <div>
          <span className="eyebrow">MADAR / {isArabic ? "سوق التجار" : "TRADER MARKET"}</span>
          <h2 id="market-highlights-title">{isArabic ? "عروض الخامات من التجار" : "Stone offers from traders"}</h2>
          <p>{isArabic ? "تصفح الخامات المعروضة وتواصل مع أصحاب العروض مباشرة." : "Browse listed materials and contact the traders directly."}</p>
        </div>
        <button className="market-highlights-browse" type="button" onClick={onBrowse}>
          {isArabic ? "كل العروض" : "All offers"} <ArrowLeft size={17} />
        </button>
      </div>
      {loading ? (
        <div className="market-highlights-empty">{isArabic ? "جارٍ تحميل أحدث العروض..." : "Loading the latest offers..."}</div>
      ) : listings.length ? (
        <div className="market-highlights-grid">
          {listings.map((item) => {
            const stone = stones[item.stone_type_id];
            const profile = item.seller_id ? profiles[item.seller_id] : undefined;
            const image = item.image_url || stone?.image_url;
            return (
              <article className="market-highlight-card" key={item.id}>
                <div className="market-highlight-image">
                  {image ? <img src={image} alt={stone?.name_ar || item.title} loading="lazy" /> : <div className="market-highlight-image-fallback"><ShoppingBag size={34} /></div>}
                </div>
                <div className="market-highlight-copy">
                  <span className="market-highlight-type">{stone ? (isArabic ? stone.name_ar : stone.name_en || stone.name_ar) : (isArabic ? "خامة حجر" : "Stone material")}</span>
                  <h3>{item.title}</h3>
                  <strong className="market-highlight-price">{priceLabel(item, language)}</strong>
                  <span className="market-highlight-meta">{[item.finish, item.dimensions, item.availability].filter(Boolean).join(" · ")}</span>
                  {item.seller_id && <div className="market-highlight-seller">
                    <button type="button" onClick={() => onProfile(item.seller_id!)} aria-label={isArabic ? "عرض ملف التاجر" : "View trader profile"}>
                      {profile?.avatar_url ? <img className="market-highlight-avatar" src={profile.avatar_url} alt="" /> : <UserRound size={19} />}
                      <span>{profile?.business_name || profile?.full_name || (isArabic ? "ملف التاجر" : "Trader profile")}</span>
                      {profile?.is_verified && <BadgeCheck size={15} />}
                    </button>
                  </div>}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="market-highlights-empty-state">
          <span className="market-highlights-empty-icon"><ShoppingBag size={27} /></span>
          <h3>{isTrader ? (isArabic ? "لسه ما نشرتش عروضك" : "You have not published any offers yet") : isAuthenticated ? (isArabic ? "حسابك جاهز على MADAR" : "Your MADAR account is ready") : (isArabic ? "لسه مفيش عروض منشورة" : "No published offers yet")}</h3>
          <p>{isTrader ? (isArabic ? "حسابك مسجل كتاجر بالفعل. أضف أول عرض لخاماتك من لوحة التاجر وسيظهر هنا بعد اعتماده." : "Your trader account is already active. Add your first material offer from the trader dashboard; it will appear here after approval.") : isAuthenticated ? (isArabic ? "أنت مسجل بالفعل. يمكنك إدارة حسابك ومتابعة نشاطك من هنا." : "You are already signed in. Manage your account and continue from here.") : (isArabic ? "سوق العروض جاهز لاستقبال عروض التجار. كن أول من يعرض خاماته على MADAR." : "The marketplace is ready for trader listings. Be the first to publish your materials on MADAR.")}</p>
          {authReady && <button className="primary-button" type="button" onClick={isTrader ? onTraderListings : isAuthenticated ? onAccount : onRegister}>
            {isTrader ? (isArabic ? "أضف عرضك الآن" : "Add your offer") : isAuthenticated ? (isArabic ? "إدارة حسابي" : "Manage my account") : (isArabic ? "سجّل كتاجر وانشر عرضك" : "Join as a trader")} <ArrowLeft size={17} />
          </button>}
        </div>
      )}
    </section>
  );
}
