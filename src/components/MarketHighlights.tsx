import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ShoppingBag, UserRound, BadgeCheck, X, Eye } from "lucide-react";
import { supabase } from "../lib/supabase";

type Language = "AR" | "EN";
type Props = { language: Language; isTrader: boolean; isAuthenticated: boolean; authReady: boolean; onBrowse: () => void; onTraderListings: () => void; onAccount: () => void; onProfile: (id: string) => void };
type Listing = {
  id: number; stone_type_id: number; seller_id: string | null; title: string; finish: string | null;
  dimensions: string | null; image_url: string | null; availability: string | null;
  price: number | string | null; currency: string | null; unit: string | null;
  description?: string | null; quantity?: number | string | null; material_name?: string | null;
  material_type?: string | null; origin?: string | null; origin_country?: string | null;
  grade?: string | null; thickness_cm?: number | string | null; image_urls?: string[] | null;
};
type StoneInfo = { id: number; name_ar: string; name_en: string | null; image_url: string | null };
type PublicProfile = { user_id: string; full_name: string | null; avatar_url: string | null; business_name: string | null; is_verified: boolean | null };

function priceLabel(item: Listing, language: Language) {
  if (item.price === null || !Number.isFinite(Number(item.price))) return language === "AR" ? "السعر عند التواصل" : "Contact for price";
  try {
    const value = new Intl.NumberFormat(language === "AR" ? "ar-EG" : "en-US", { style: "currency", currency: item.currency || "EGP", maximumFractionDigits: 2 }).format(Number(item.price));
    return item.unit ? value + " / " + item.unit : value;
  } catch { return String(item.price) + " " + (item.currency || "EGP"); }
}

export default function MarketHighlights({ language, isTrader, isAuthenticated, authReady, onBrowse, onTraderListings, onAccount, onProfile }: Props) {
  const isArabic = language === "AR";
  const liteMotion = document.documentElement.dataset.performance === "lite";
  const [listings, setListings] = useState<Listing[]>([]);
  const [stones, setStones] = useState<Record<number, StoneInfo>>({});
  const [profiles, setProfiles] = useState<Record<string, PublicProfile>>({});
  const [loading, setLoading] = useState(true);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) { setLoading(false); return; }
      const { data, error } = await supabase.from("hf_listings").select("*").eq("status", "active").order("id", { ascending: false }).limit(6);
      if (!active) return;
      if (error || !data?.length) { setListings([]); setLoading(false); return; }
      const rows = data as Listing[];
      const ids = Array.from(new Set(rows.map(row => row.stone_type_id).filter((id): id is number => Number.isFinite(id))));
      const sellerIds = Array.from(new Set(rows.map(row => row.seller_id).filter((id): id is string => Boolean(id))));
      const { data: stoneRows } = ids.length ? await supabase.from("hf_stone_types").select("id,name_ar,name_en,image_url").in("id", ids) : { data: [] as StoneInfo[] };
      let profileRows: PublicProfile[] = [];
      if (sellerIds.length) {
        const { data } = await supabase.from("hf_public_profiles").select("user_id,full_name,avatar_url,business_name,is_verified").in("user_id", sellerIds);
        profileRows = (data ?? []) as PublicProfile[];
      }
      if (!active) return;
      const stoneLookup: Record<number, StoneInfo> = {};
      (stoneRows ?? []).forEach(item => { stoneLookup[item.id] = item as StoneInfo; });
      const profileLookup: Record<string, PublicProfile> = {};
      profileRows.forEach(item => { profileLookup[item.user_id] = item; });
      setStones(stoneLookup); setProfiles(profileLookup); setListings(rows); setLoading(false);
    }
    void load();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!selectedListing) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setSelectedListing(null); };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [selectedListing]);

  const selectedStone = selectedListing ? stones[selectedListing.stone_type_id] : undefined;
  const selectedSeller = selectedListing?.seller_id ? profiles[selectedListing.seller_id] : undefined;
  const selectedImages = selectedListing ? (selectedListing.image_urls?.length ? selectedListing.image_urls : selectedListing.image_url ? [selectedListing.image_url] : selectedStone?.image_url ? [selectedStone.image_url] : []) : [];

  return (
    <section className="market-highlights" aria-labelledby="market-highlights-title">
      <div className="market-highlights-heading"><div>
        <span className="eyebrow">MADAR / {isArabic ? "سوق التجار" : "TRADER MARKET"}</span>
        <h2 id="market-highlights-title">{isArabic ? "عروض الخامات من التجار" : "Stone offers from traders"}</h2>
        <p>{isArabic ? "تصفح الخامات وافتح تفاصيل أي عرض مباشرة من الرئيسية." : "Browse materials and open any offer directly from the homepage."}</p>
      </div><button className="market-highlights-browse" type="button" onClick={onBrowse}>{isArabic ? "كل العروض" : "All offers"} <ArrowLeft size={17}/></button></div>
      {loading ? <div className="market-highlights-empty">{isArabic ? "جارٍ تحميل أحدث العروض..." : "Loading the latest offers..."}</div> : listings.length ? (
        <motion.div className="market-highlights-grid" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }} variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.075 } } }}>{listings.map(item => {
          const stone = stones[item.stone_type_id], profile = item.seller_id ? profiles[item.seller_id] : undefined, image = item.image_url || stone?.image_url;
          return <motion.article className="market-highlight-card" key={item.id} variants={liteMotion ? { hidden: { opacity: 0 }, visible: { opacity: 1 } } : { hidden: { opacity: 0, y: 22, rotateX: 3 }, visible: { opacity: 1, y: 0, rotateX: 0 } }} transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }} whileHover={document.documentElement.dataset.performance === "lite" ? undefined : { y: -6, scale: 1.012 }} style={{ transformPerspective: 900 }}>
            <button className="market-highlight-open" type="button" onClick={() => setSelectedListing(item)} aria-label={isArabic ? "عرض تفاصيل المنتج" : "View offer details"}>
              <div className="market-highlight-image">{image ? <img src={image} alt={stone?.name_ar || item.title} loading="lazy"/> : <div className="market-highlight-image-fallback"><ShoppingBag size={34}/></div>}</div>
              <div className="market-highlight-copy"><span className="market-highlight-type">{stone ? (isArabic ? stone.name_ar : stone.name_en || stone.name_ar) : (isArabic ? "خامة حجر" : "Stone material")}</span>
                <h3>{item.title}</h3><strong className="market-highlight-price">{priceLabel(item, language)}</strong>
                <span className="market-highlight-meta">{[item.finish,item.dimensions,item.availability].filter(Boolean).join(" · ")}</span>
                <span className="market-highlight-details-link"><Eye size={14}/>{isArabic ? "عرض التفاصيل" : "View details"}</span>
              </div>
            </button>
            {item.seller_id && <div className="market-highlight-seller"><button type="button" onClick={() => onProfile(item.seller_id!)} aria-label={isArabic ? "عرض ملف التاجر" : "View trader profile"}>
              {profile?.avatar_url ? <img className="market-highlight-avatar" src={profile.avatar_url} alt=""/> : <UserRound size={19}/>}
              <span>{profile?.business_name || profile?.full_name || (isArabic ? "ملف التاجر" : "Trader profile")}</span>{profile?.is_verified && <BadgeCheck size={15}/>}
            </button></div>}
          </motion.article>;
        })}</motion.div>
      ) : <div className="market-highlights-empty-state"><span className="market-highlights-empty-icon"><ShoppingBag size={27}/></span>
        <h3>{isTrader ? (isArabic ? "لسه ما نشرتش عروضك" : "You have not published any offers yet") : isAuthenticated ? (isArabic ? "حسابك جاهز على MADAR" : "Your MADAR account is ready") : (isArabic ? "لسه مفيش عروض منشورة" : "No published offers yet")}</h3>
        <p>{isTrader ? (isArabic ? "حسابك مسجل كتاجر بالفعل. أضف أول عرض لخاماتك من لوحة التاجر وسيظهر هنا بعد اعتماده." : "Your trader account is active. Add your first offer from the trader dashboard; it will appear here after approval.") : isAuthenticated ? (isArabic ? "أنت مسجل بالفعل. يمكنك إدارة حسابك ومتابعة نشاطك من هنا." : "You are signed in. Manage your account and continue from here.") : (isArabic ? "سوق العروض جاهز لاستقبال عروض التجار. كن أول من يعرض خاماته على MADAR." : "The marketplace is ready for trader listings.")}</p>
        {authReady && (isTrader || isAuthenticated) && <button className="primary-button" type="button" onClick={isTrader ? onTraderListings : onAccount}>{isTrader ? (isArabic ? "أضف عرضك الآن" : "Add your offer") : (isArabic ? "إدارة حسابي" : "Manage my account")} <ArrowLeft size={17}/></button>}
      </div>}

      <AnimatePresence>{selectedListing && <motion.div className="market-offer-modal-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={event => { if (event.target === event.currentTarget) setSelectedListing(null); }}>
        <motion.section className="market-offer-modal" role="dialog" initial={{ opacity: 0, y: 24, scale: 0.97, rotateX: 2 }} animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} aria-modal="true" aria-labelledby="market-offer-modal-title" dir={isArabic ? "rtl" : "ltr"}>
          <button className="market-offer-modal-close" type="button" onClick={() => setSelectedListing(null)} aria-label={isArabic ? "إغلاق" : "Close"}><X size={21}/></button>
          <div className="market-offer-modal-content">
            <div className="market-offer-modal-gallery">{selectedImages.length ? <img src={selectedImages[0]} alt={selectedListing.title}/> : <div className="market-highlight-image-fallback"><ShoppingBag size={40}/></div>}
              {selectedImages.length > 1 && <div className="market-offer-modal-thumbs">{selectedImages.slice(1,5).map((url,index)=><img key={url+index} src={url} alt={isArabic ? "صورة إضافية" : "Additional view"}/>)}</div>}
            </div>
            <div className="market-offer-modal-details"><span className="market-highlight-type">{selectedStone ? (isArabic ? selectedStone.name_ar : selectedStone.name_en || selectedStone.name_ar) : (isArabic ? "خامة حجر" : "Stone material")}</span>
              <h2 id="market-offer-modal-title">{selectedListing.title}</h2><strong className="market-offer-modal-price">{priceLabel(selectedListing, language)}</strong>
              {selectedListing.description && <p className="market-offer-modal-description">{selectedListing.description}</p>}
              <div className="market-offer-modal-specs">{[
                [isArabic ? "نوع الخامة" : "Material",selectedListing.material_name || selectedListing.material_type],
                [isArabic ? "التشطيب" : "Finish",selectedListing.finish],
                [isArabic ? "المقاسات" : "Dimensions",selectedListing.dimensions],
                [isArabic ? "السُمك" : "Thickness",selectedListing.thickness_cm ? String(selectedListing.thickness_cm)+(isArabic ? " سم" : " cm") : null],
                [isArabic ? "الكمية" : "Quantity",selectedListing.quantity == null ? null : String(selectedListing.quantity)+(selectedListing.unit ? " "+selectedListing.unit : "")],
                [isArabic ? "المنشأ" : "Origin",selectedListing.origin_country || (selectedListing.origin === "egyptian" ? (isArabic ? "مصري" : "Egyptian") : selectedListing.origin)],
                [isArabic ? "الفرز" : "Grade",selectedListing.grade],
                [isArabic ? "التوافر" : "Availability",selectedListing.availability],
              ].filter((entry): entry is [string,string] => Boolean(entry[1])).map(([label,value])=><div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div>
              {selectedListing.seller_id && <div className="market-offer-modal-seller"><div><strong>{selectedSeller?.business_name || selectedSeller?.full_name || (isArabic ? "التاجر" : "Trader")}</strong>{selectedSeller?.is_verified && <span><BadgeCheck size={15}/>{isArabic ? "حساب موثّق" : "Verified"}</span>}</div>
                <button type="button" onClick={() => { setSelectedListing(null); onProfile(selectedListing.seller_id!); }}>{isArabic ? "عرض ملف التاجر" : "View trader profile"} <ArrowLeft size={16}/></button>
              </div>}
            </div>
          </div>
        </motion.section>
      </motion.div>}</AnimatePresence>
    </section>
  );
}
