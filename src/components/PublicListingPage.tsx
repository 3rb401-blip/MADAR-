import { useEffect, useState } from "react";
import { ArrowRight, MapPin, Store } from "lucide-react";
import { supabase } from "../lib/supabase";
import MadarImageFallback from "./MadarImageFallback";
import ShareDialog from "./ShareDialog";
import { Share2 } from "lucide-react";

type Language = "AR" | "EN";
type Listing = {
  id: number; title: string; description: string | null; material_name: string | null;
  material_type: string | null; color: string | null; pattern: string | null;
  origin: string | null; grade: string | null; finish: string | null; dimensions: string | null;
  thickness_cm: number | string | null; image_url: string | null; image_urls: string[] | null;
  price: number | string | null; currency: string | null; unit: string | null;
  quantity: number | string | null; availability: string | null; seller_id: string | null;
};
type Seller = { user_id: string; full_name: string | null; business_name: string | null; city: string | null; governorate: string | null; avatar_url: string | null; business_logo_url: string | null; is_verified: boolean | null };

function priceText(item: Listing, ar: boolean) {
  const value = Number(item.price);
  if (item.price === null || !Number.isFinite(value)) return ar ? "السعر عند التواصل" : "Contact for price";
  try { return new Intl.NumberFormat(ar ? "ar-EG" : "en-US", { style: "currency", currency: item.currency || "EGP", maximumFractionDigits: 2 }).format(value) + (item.unit ? " / " + item.unit : ""); }
  catch { return String(value) + " " + (item.currency || "EGP") + (item.unit ? " / " + item.unit : ""); }
}

export default function PublicListingPage({ language, listingId }: { language: Language; listingId: number }) {
  const ar = language === "AR";
  const [listing, setListing] = useState<Listing | null>(null);
  const [seller, setSeller] = useState<Seller | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!supabase || !Number.isSafeInteger(listingId) || listingId <= 0) { setError(ar ? "رابط المنتج غير صالح." : "Invalid product link."); setLoading(false); return; }
      setLoading(true); setError("");
      const result = await supabase.from("hf_listings")
        .select("id,title,description,material_name,material_type,color,pattern,origin,grade,finish,dimensions,thickness_cm,image_url,image_urls,price,currency,unit,quantity,availability,seller_id")
        .eq("id", listingId).eq("status", "active").maybeSingle();
      if (cancelled) return;
      if (result.error || !result.data) { setListing(null); setError(ar ? "المنتج غير متاح حاليًا أو تم حذفه." : "This product is unavailable or has been removed."); setLoading(false); return; }
      const row = result.data as Listing;
      setListing(row);
      if (row.seller_id) {
        const profile = await supabase.from("hf_public_profiles").select("user_id,full_name,business_name,city,governorate,avatar_url,business_logo_url,is_verified").eq("user_id", row.seller_id).maybeSingle();
        if (!cancelled) setSeller(profile.data as Seller | null);
      }
      if (!cancelled) setLoading(false);
    }
    void load();
    return () => { cancelled = true; };
  }, [listingId, ar]);

  useEffect(() => {
    const title = listing ? (ar ? listing.title + " | MADAR" : listing.title + " | MADAR") : "MADAR | " + (ar ? "تفاصيل المنتج" : "Product details");
    const description = listing ? (listing.description || (ar ? "اكتشف " + listing.title + " وتواصل مع المورد عبر منصة MADAR." : "Discover " + listing.title + " and connect with its supplier on MADAR.")).slice(0, 155) : (ar ? "تفاصيل المنتجات والعروض المنشورة على منصة MADAR." : "Product details and published offers on MADAR.");
    document.title = title;
    let meta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!meta) { meta = document.createElement("meta"); meta.name = "description"; document.head.appendChild(meta); }
    meta.content = description;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
    canonical.href = window.location.origin + "/product/" + listingId;
    return () => { document.title = "MADAR — Empire of Stones"; };
  }, [listing, listingId, ar]);

  if (loading) return <div className="catalog-status">{ar ? "جارٍ تحميل المنتج..." : "Loading product..."}</div>;
  if (error || !listing) return <div className="catalog-status" role="status"><h1>{ar ? "المنتج غير متاح" : "Product unavailable"}</h1><p>{error}</p><a className="primary-button" href="/market">{ar ? "العودة إلى السوق" : "Back to marketplace"}</a></div>;

  const images = listing.image_urls?.length ? listing.image_urls : listing.image_url ? [listing.image_url] : [];
  const sellerName = seller?.business_name || seller?.full_name || (ar ? "مورد على MADAR" : "MADAR supplier");
  const rows: Array<[string, string | null | undefined]> = [
    [ar ? "نوع الخامة" : "Material", listing.material_name || listing.material_type],
    [ar ? "اللون" : "Color", listing.color], [ar ? "النقشة" : "Pattern", listing.pattern],
    [ar ? "المنشأ" : "Origin", listing.origin], [ar ? "الفرز" : "Grade", listing.grade],
    [ar ? "التشطيب" : "Finish", listing.finish], [ar ? "المقاسات" : "Dimensions", listing.dimensions],
    [ar ? "السُمك" : "Thickness", listing.thickness_cm ? String(listing.thickness_cm) + " " + (ar ? "سم" : "cm") : null],
    [ar ? "الكمية المتاحة" : "Available quantity", listing.quantity === null ? null : String(listing.quantity) + " " + (listing.unit || "")],
    [ar ? "الحالة" : "Availability", listing.availability],
  ];
  return <article dir={ar ? "rtl" : "ltr"} style={{ maxWidth: 1080, margin: "0 auto", padding: "24px 16px 64px", color: "var(--text, inherit)" }}>
    <a href="/market" style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 20, color: "inherit", textDecoration: "none" }}><ArrowRight size={17}/>{ar ? "العودة إلى السوق" : "Back to marketplace"}</a>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", gap: 28, alignItems: "start" }}>
      <div className="madar-product-gallery">
        <div className="madar-product-stage">
          {images.length ? <MadarImageFallback src={images[Math.min(selectedImageIndex, images.length - 1)]} variant="product" alt={listing.title} className="public-listing-image" imageStyle={{ width: "100%", height: "clamp(250px, 42vw, 480px)", maxHeight: "480px", objectFit: "contain", borderRadius: 16, background: "var(--surface-2, rgba(128,128,128,.10))" }} /> : <div style={{ minHeight: 280, display: "grid", placeItems: "center", background: "rgba(128,128,128,.12)", borderRadius: 18 }}>{ar ? "لا توجد صورة متاحة" : "No image available"}</div>}
        </div>
        {images.length > 1 && <div className="madar-gallery-thumbnails" role="group" aria-label={ar ? "صور المنتج" : "Product images"}>{images.map((src,i)=><button type="button" key={src + i} className={selectedImageIndex === i ? "madar-gallery-thumb is-active" : "madar-gallery-thumb"} aria-label={ar ? "عرض الصورة " + (i+1) : "Show image " + (i+1)} aria-pressed={selectedImageIndex === i} onClick={()=>setSelectedImageIndex(i)}><MadarImageFallback src={src} variant="gallery" alt={listing.title + " " + (i+1)} /></button>)}</div>}
      </div>
      <div>
        <span className="catalog-eyebrow">MADAR / {ar ? "تفاصيل العرض" : "PRODUCT DETAILS"}</span>
        <h1 style={{ fontSize: "clamp(26px,4vw,42px)", lineHeight: 1.25, margin: "12px 0" }}>{listing.title}</h1>
        <strong style={{ display: "block", fontSize: 24, margin: "16px 0" }}>{priceText(listing, ar)}</strong>
        <button type="button" className="madar-product-share-trigger" onClick={()=>setShareOpen(true)}><Share2 size={17}/>{ar?"مشاركة المنتج":"Share product"}</button>
        {listing.description && <p style={{ lineHeight: 1.9, whiteSpace: "pre-wrap" }}>{listing.description}</p>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 10, marginTop: 20 }}>
          {rows.filter((r)=>r[1]).map(([label,value])=><div key={label} style={{ padding: 13, border: "1px solid rgba(150,150,150,.25)", borderRadius: 12 }}><small style={{ display: "block", opacity: .7, marginBottom: 5 }}>{label}</small><strong>{value}</strong></div>)}
        </div>
        {seller && <a href={"/profile/" + encodeURIComponent(seller.user_id)} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 24, padding: 14, border: "1px solid rgba(150,150,150,.25)", borderRadius: 14, color: "inherit", textDecoration: "none" }}>
          {seller.business_logo_url || seller.avatar_url ? <img src={seller.business_logo_url || seller.avatar_url || ""} alt="" style={{ width: 52, height: 52, objectFit: "cover", borderRadius: "50%" }} /> : <Store size={28}/>}
          <span><strong style={{ display: "block" }}>{sellerName}</strong><small>{[seller.city,seller.governorate].filter(Boolean).join("، ") || (ar ? "ملف المورد" : "Supplier profile")}{seller.is_verified ? " · " + (ar ? "موثّق" : "Verified") : ""}</small></span>
        </a>}
      </div>
    </div>
    <ShareDialog open={shareOpen} onClose={()=>setShareOpen(false)} title={listing.title} url={`/product/${listing.id}`} image={listing.image_url} language={language}/>
  </article>;
}
