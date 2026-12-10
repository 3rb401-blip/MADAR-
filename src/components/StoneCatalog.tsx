
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search, SlidersHorizontal, Gem, MapPin, Layers3, RefreshCw, X, MessageCircle, Heart, GitCompareArrows,
  ChevronLeft, ChevronRight, Maximize2, ShoppingBag, Compass, ChevronDown, Phone, Copy, Plus,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import MerchantReviews from "./MerchantReviews";
import MadarImageFallback from "./MadarImageFallback";

type Language = "AR" | "EN";
type CatalogMode = "buy" | "explore";
type CatalogFamily = "all" | "egyptian-marble" | "imported-marble" | "egyptian-granite" | "imported-granite" | "quartz" | "natural-stone" | "onyx" | "quartzite" | "travertine" | "other-stones" | "engineered-surfaces";

type StoneCatalogProps = {
  language: Language;
  initialSearch?: string;
  mode?: CatalogMode;
  initialFamily?: CatalogFamily;
  savedOnly?: boolean;
  initialListingId?: number;
};

type Category = {
  id: number;
  name_ar: string;
  name_en: string | null;
};

type Stone = {
  id: number;
  category_id: number;
  name_ar: string;
  name_en: string | null;
  slug: string;
  origin_country: string | null;
  description_ar: string | null;
  image_url: string | null;
  finishes: string[] | null;
  specs: Record<string, unknown> | null;
};

type SellerContact = { business_name:string|null; business_type:string|null; description:string|null; city:string|null; governorate:string|null; phone:string|null; whatsapp:string|null };
function sellerWhatsAppUrl(value:string):string {
  const raw=value.trim();
  let digits=raw.replace(/\D/g,"");
  if(digits.startsWith("00")) digits=digits.slice(2);
  else if(digits.startsWith("0")) digits="20"+digits.slice(1);
  return digits ? "https://wa.me/"+digits : "";
}

type Listing = {
  id: number;
  stone_type_id: number | null;
  material_name?: string | null;
  material_type?: string | null;
  color?: string | null;
  pattern?: string | null;
  origin?: string | null;
  grade?: string | null;
  description?: string | null;
  seller_id: string | null;
  title: string;
  finish: string | null;
  dimensions: string | null;
  image_url: string | null;
  image_urls?: string[] | null;
  video_urls?: string[] | null;
  availability: string | null;
  price: number | string | null;
  currency: "EGP" | "USD" | "EUR" | string | null;
  unit: string | null;
  quantity: number | string | null;
  thickness_cm?: number | string | null;
};

const translations = {
  AR: {
    eyebrow: "MADAR STONE CATALOG",
    title: "اكتشف عالم الخامات",
    exploreDescription: "اكتشف أنواع الرخام والجرانيت والكوارتز والأحجار الطبيعية ومواصفاتها.",
    classificationNote: "التصنيف في الكتالوج تجاري حسب المتداول في سوق الحجر؛ وقد يختلف عن التصنيف الجيولوجي. ستجد التوضيح والمراجع داخل تفاصيل الخامة عند توفرها.",
    reference: "مرجع التصنيف الجيولوجي",
    tradeReference: "مرجع الاسم التجاري",
    buyDescription: "تصفح الخامات المتاحة لدى التجار والموردين والعروض المنشورة.",
    search: "ابحث باسم الخامة أو بالإنجليزية...",
    allCategories: "كل التصنيفات",
    allOrigins: "كل المناشئ",
    allFinishes: "كل التشطيبات",
    allThicknesses: "كل التخانات",
    allDimensions: "كل المقاسات",
    familyAll: "كل الخامات", familyEgyptianMarble: "رخام مصري", familyImportedMarble: "رخام مستورد", familyEgyptianGranite: "جرانيت مصري", familyImportedGranite: "جرانيت مستورد", familyQuartz: "كوارتز",
    color: "اللون", allColors: "كل الألوان", format: "الشكل والتوريد", allFormats: "كل الأشكال",
    category: "تصنيف الخامة",
    origin: "بلد المنشأ",
    finish: "التشطيب",
    thickness: "التخانة",
    dimension: "المقاس",
    results: "خامة",
    originLabel: "المنشأ",
    finishes: "التشطيبات",
    dimensions: "المقاسات",
    specifications: "المواصفات الفنية",
    offers: "عرض",
    noOffers: "لا توجد عروض منشورة",
    noResults: "لا توجد خامات مطابقة للبحث والفلاتر.",
    noBuyResults: "لا توجد عروض شراء منشورة حاليًا.",
    loading: "جارٍ تحميل كتالوج MADAR...",
    error: "تعذر تحميل بيانات الكتالوج. تحقق من اتصال قاعدة البيانات وحاول مرة أخرى.",
    setupError: "اتصال قاعدة البيانات غير مضبوط حاليًا.",
    retry: "إعادة المحاولة",
    clear: "مسح البحث",
    clearFilters: "مسح الفلاتر",
    stoneFallback: "حجر طبيعي",
    details: "تفاصيل الخامة",
    close: "إغلاق",
    availableOffers: "عروض الموردين",
    offerName: "اسم العرض",
    offerFinish: "التشطيب",
    offerDimensions: "المقاسات",
    availability: "التوفر",
    price: "السعر",
    contactForPrice: "السعر عند التواصل",
    quantity: "الكمية المتاحة",
    notSpecified: "غير محدد",
    viewDetails: "التفاصيل",
    noDescription: "لا يوجد وصف إضافي لهذه الخامة حاليًا.",
    filterTitle: "البحث والتصفية",
    all: "الكل",
    showFilters: "عرض الفلاتر",
    hideFilters: "إخفاء الفلاتر",
    buyMode: "عروض الشراء",
    exploreMode: "استكشاف الخامات",
    backToTop: "العودة لأعلى",
    contactSeller: "بيانات التاجر والتواصل",
    signInContact: "سجّل الدخول لعرض بيانات التواصل",
    contactError: "تعذر عرض بيانات التاجر. حاول مرة أخرى.",
    inquiry: "إرسال استفسار", inquiryMessage: "اكتب استفسارك للتاجر", inquiryQuantity: "الكمية المطلوبة", sendInquiry: "إرسال الاستفسار", cancelInquiry: "إلغاء", inquirySent: "تم إرسال استفسارك للتاجر.", inquiryLogin: "سجّل الدخول بحساب مشتري لإرسال استفسار.", inquiryError: "تعذر إرسال الاستفسار. حاول مرة أخرى.",
    whatsapp: "تواصل عبر واتساب",
    saveOffer: "حفظ العرض", removeSaved: "إزالة من المحفوظات", signInSave: "سجّل الدخول لحفظ العروض.", compare: "مقارنة", compareSelected: "قارن المنتجات جنبًا إلى جنب", compareLimit: "المقارنة متاحة بين منتجين فقط.", removeCompare: "إزالة من المقارنة", clearCompare: "مسح المقارنة", compareEmpty: "اختر المنتج الثاني لإكمال المقارنة.", compareSearch: "ابحث عن منتج آخر بالاسم أو الخامة...", addCompare: "إضافة للمقارنة", compareSelectedCount: "المنتجان المختاران", compareFirstPrompt: "تم اختيار المنتج الأول. ارجع للسوق واختر المنتج الثاني للمقارنة.", compareSecondPrompt: "اختر منتجًا مختلفًا عن المنتج الأول.", comparePageTitle: "مقارنة المنتجات", compareBackMarket: "العودة إلى السوق", compareChangeSecond: "تغيير المنتج الثاني", compareDifference: "الاختلافات بين المنتجين",
  },
  EN: {
    eyebrow: "MADAR STONE CATALOG",
    title: "Explore the World of Stone",
    exploreDescription: "Discover marble, granite, quartz, and natural stones with their specifications.",
    classificationNote: "Catalog categories follow commercial stone-market usage and may differ from geological classification. Where available, details include the distinction and a reference.",
    reference: "Geological classification reference",
    tradeReference: "Commercial trade-name reference",
    buyDescription: "Browse materials available from suppliers and published offers.",
    search: "Search by stone name or origin...",
    allCategories: "All Categories",
    allOrigins: "All Origins",
    allFinishes: "All Finishes",
    allThicknesses: "All Thicknesses",
    allDimensions: "All Dimensions",
    familyAll: "All Materials", familyEgyptianMarble: "Egyptian Marble", familyImportedMarble: "Imported Marble", familyEgyptianGranite: "Egyptian Granite", familyImportedGranite: "Imported Granite", familyQuartz: "Quartz",
    color: "Color", allColors: "All Colors", format: "Format", allFormats: "All Formats",
    category: "Stone Category",
    origin: "Country of Origin",
    finish: "Finish",
    thickness: "Thickness",
    dimension: "Dimensions",
    results: "materials",
    originLabel: "Origin",
    finishes: "Finishes",
    dimensions: "Dimensions",
    specifications: "Technical Specifications",
    offers: "offers",
    noOffers: "No published offers",
    noResults: "No materials match your search and filters.",
    noBuyResults: "No purchase offers are currently published.",
    loading: "Loading MADAR catalog...",
    error: "Could not load catalog data. Check your database connection and try again.",
    setupError: "The database connection is not configured.",
    retry: "Try Again",
    clear: "Clear search",
    clearFilters: "Clear filters",
    stoneFallback: "Natural Stone",
    details: "Stone Details",
    close: "Close",
    availableOffers: "Supplier Offers",
    offerName: "Offer",
    offerFinish: "Finish",
    offerDimensions: "Dimensions",
    availability: "Availability",
    price: "Price",
    contactForPrice: "Contact for price",
    quantity: "Available quantity",
    notSpecified: "Not specified",
    viewDetails: "Details",
    noDescription: "No additional description is available for this stone.",
    filterTitle: "Search and Filter",
    all: "All",
    showFilters: "Show Filters",
    hideFilters: "Hide Filters",
    buyMode: "Purchase Offers",
    exploreMode: "Explore Materials",
    backToTop: "Back to Top",
    contactSeller: "Trader contact details",
    signInContact: "Sign in to view contact details",
    contactError: "Unable to load trader details. Please try again.",
    inquiry: "Send inquiry", inquiryMessage: "Write your inquiry to the trader", inquiryQuantity: "Requested quantity", sendInquiry: "Send inquiry", cancelInquiry: "Cancel", inquirySent: "Your inquiry was sent to the trader.", inquiryLogin: "Sign in with a buyer account to send an inquiry.", inquiryError: "Unable to send inquiry. Please try again.",
    whatsapp: "Contact on WhatsApp",
    saveOffer: "Save offer", removeSaved: "Remove saved offer", signInSave: "Sign in to save offers.", compare: "Compare", compareSelected: "Compare products side by side", compareLimit: "You can compare exactly two products.", removeCompare: "Remove from comparison", clearCompare: "Clear comparison", compareEmpty: "Choose the second product to complete the comparison.", compareSearch: "Search another product by name or material...", addCompare: "Add to comparison", compareSelectedCount: "Selected products", compareFirstPrompt: "First product selected. Return to the marketplace and choose the second product.", compareSecondPrompt: "Choose a different product from the first one.", comparePageTitle: "Product comparison", compareBackMarket: "Back to marketplace", compareChangeSecond: "Change second product", compareDifference: "Differences between products",
  },
};

function formatListingPrice(price: number | string | null, currency: string | null, unit: string | null, language: Language): string {
  const numericPrice = price === null ? NaN : Number(price);
  if (!Number.isFinite(numericPrice)) return translations[language].contactForPrice;
  try {
    const formatted = new Intl.NumberFormat(language === "AR" ? "ar-EG" : "en-US", {
      style: "currency",
      currency: currency || "EGP",
      maximumFractionDigits: 2,
    }).format(numericPrice);
    return unit ? `${formatted} / ${unit}` : formatted;
  } catch {
    return `${numericPrice.toLocaleString(language === "AR" ? "ar-EG" : "en-US")} ${currency || "EGP"}${unit ? ` / ${unit}` : ""}`;
  }
}

function getSpecificationLabel(key: string, language: Language): string {
  const labels: Record<string, { AR: string; EN: string }> = {
    geological_classification: { AR: "التصنيف الجيولوجي", EN: "Geological classification" },
    grade: { AR: "الفرز", EN: "Grade" },
    format: { AR: "الصنف", EN: "Format" },
    material_type: { AR: "نوع الخامة", EN: "Material type" },
    color: { AR: "اللون", EN: "Color" },
    colors: { AR: "الألوان", EN: "Colors" },
    pattern: { AR: "النقشة", EN: "Pattern" },
    origin: { AR: "بلد المنشأ", EN: "Country of origin" },
    origin_country: { AR: "بلد المنشأ", EN: "Country of origin" },
    finish: { AR: "التشطيب", EN: "Finish" },
    dimensions: { AR: "الأبعاد", EN: "Dimensions" },
    thickness: { AR: "السُمك", EN: "Thickness" },
    thickness_cm: { AR: "السُمك", EN: "Thickness" },
    thickness_mm: { AR: "السُمك", EN: "Thickness" },
  };
  const normalized = key.trim().toLowerCase();
  if (labels[normalized]) return labels[normalized][language];
  const readable = normalized.replace(/[_-]+/g, " ").replace(/\\b\\w/g, (letter) => letter.toUpperCase());
  return language === "AR" ? "مواصفة" : readable || key;
}

function getLocalizedValue(value: unknown, language: Language): string {
  const raw = getDisplayValue(value);
  if (!raw) return "";
  const dictionary: Record<string, { AR: string; EN: string }> = {
    egyptian: { AR: "مصري", EN: "Egyptian" },
    egypt: { AR: "مصر", EN: "Egypt" },
    "egyptian marble": { AR: "رخام مصري", EN: "Egyptian marble" },
    "egyptian granite": { AR: "جرانيت مصري", EN: "Egyptian granite" },
    imported: { AR: "مستورد", EN: "Imported" },
    natural: { AR: "طبيعي", EN: "Natural" },
    polished: { AR: "لامع", EN: "Polished" },
    honed: { AR: "مطفي", EN: "Honed" },
    brushed: { AR: "مُفرّش", EN: "Brushed" },
    leather: { AR: "جلدي", EN: "Leather" },
    slabs: { AR: "ألواح", EN: "Slabs" },
    tiles: { AR: "بلاطات", EN: "Tiles" },
    blocks: { AR: "بلوكات", EN: "Blocks" },
  };
  return raw.split(/(،|,|\s+\/\s+)/).map((part) => {
    const key = part.trim().toLowerCase();
    return dictionary[key]?.[language] ?? part;
  }).join("");
}

function getLocalizedOrigin(origin: string | null | undefined, language: Language): string {
  if (!origin) return "";
  const normalized = origin.trim().toLowerCase();
  const countries: Record<string, { AR: string; EN: string }> = {
    egyptian: { AR: "مصر", EN: "Egypt" },
    egypt: { AR: "مصر", EN: "Egypt" },
    مصر: { AR: "مصر", EN: "Egypt" },
    turkey: { AR: "تركيا", EN: "Turkey" },
    turkish: { AR: "تركيا", EN: "Turkey" },
    italy: { AR: "إيطاليا", EN: "Italy" },
    italian: { AR: "إيطاليا", EN: "Italy" },
    spain: { AR: "إسبانيا", EN: "Spain" },
    spanish: { AR: "إسبانيا", EN: "Spain" },
    greece: { AR: "اليونان", EN: "Greece" },
    greek: { AR: "اليونان", EN: "Greece" },
    india: { AR: "الهند", EN: "India" },
    indian: { AR: "الهند", EN: "India" },
    china: { AR: "الصين", EN: "China" },
    chinese: { AR: "الصين", EN: "China" },
    brazil: { AR: "البرازيل", EN: "Brazil" },
    brazilian: { AR: "البرازيل", EN: "Brazil" },
  };
  return countries[normalized]?.[language] ?? origin;
}

function getDisplayValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (["string", "number", "boolean"].includes(typeof value)) return String(value);

  if (
    Array.isArray(value) &&
    value.every((item) => ["string", "number", "boolean"].includes(typeof item))
  ) {
    return value.join("، ");
  }

  return "";
}

function uniqueValues(values: (string | null | undefined)[]): string[] {
  return Array.from(
    new Set(values.map((value) => value?.trim()).filter(Boolean) as string[])
  ).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

function getSpecificationValues(
  specs: Record<string, unknown> | null,
  keywords: string[]
): string[] {
  if (!specs) return [];

  return Object.entries(specs)
    .filter(([key]) => keywords.some((keyword) => key.toLowerCase().includes(keyword)))
    .flatMap(([, value]) => {
      const display = getDisplayValue(value);
      return display ? [display] : [];
    });
}

function getStoneSpecList(stone: Stone, keys: string[]): string[] {
  if (!stone.specs) return [];
  return Object.entries(stone.specs)
    .filter(([key]) => keys.some((needle) => key.toLowerCase().includes(needle)))
    .flatMap(([, value]) => Array.isArray(value) ? value.map(String) : [getDisplayValue(value)])
    .map((value) => value.trim()).filter(Boolean);
}

function isEgyptianStone(stone: Stone): boolean {
  const origin = (stone.origin_country ?? "").trim().toLowerCase();
  return origin === "مصر" || origin === "egypt" || origin.includes("egypt");
}

function matchesCatalogFamily(stone: Stone, family: CatalogFamily): boolean {
  if (family === "all") return true;
  if (family === "quartz") return stone.category_id === 3;
  if (family === "egyptian-marble") return stone.category_id === 1 && isEgyptianStone(stone);
  if (family === "imported-marble") return stone.category_id === 1 && Boolean(stone.origin_country) && !isEgyptianStone(stone);
  if (family === "egyptian-granite") return stone.category_id === 2 && isEgyptianStone(stone);
  if (family === "imported-granite") return stone.category_id === 2 && Boolean(stone.origin_country) && !isEgyptianStone(stone);
  if (family === "natural-stone") return stone.category_id === 4;
  if (family === "onyx") return stone.category_id === 5;
  if (family === "quartzite") return stone.category_id === 6;
  if (family === "travertine") return stone.category_id === 7;
  if (family === "other-stones") return stone.category_id === 8;
  return stone.category_id === 9;
}

function getThicknessValues(stone: Stone, offers: Listing[]): string[] {
  // Thickness is a dedicated field. Never infer it from the dimensions string:
  // dimensions such as "60 × 60 × 2 cm" must remain intact in the dimensions row.
  const specValues = Object.entries(stone.specs ?? {})
    .filter(([key]) => /^(thickness|thickness_cm|thickness_mm|thick|gauge|سُمك|سمك|تخانة|السماكة)$/i.test(key.trim()))
    .flatMap(([key, value]) => {
      const values = Array.isArray(value) ? value : [value];
      return values.map((item) => {
        const numeric = Number(item);
        if (Number.isFinite(numeric) && /thickness_mm/i.test(key)) {
          return `${(numeric / 10).toLocaleString("en-US")} سم (${numeric} مم)`;
        }
        if (Number.isFinite(numeric) && /thickness(_cm)?/i.test(key)) {
          return `${numeric.toLocaleString("en-US")} سم`;
        }
        return getDisplayValue(item);
      }).filter(Boolean);
    });

  const offerValues = offers
    .map((offer) => Number(offer.thickness_cm))
    .filter((value) => Number.isFinite(value) && value > 0)
    .map((value) => `${value.toLocaleString("en-US")} سم (${(value * 10).toLocaleString("en-US")} مم)`);

  return uniqueValues([...specValues, ...offerValues]);
}

function getDimensionValues(stone: Stone, offers: Listing[]): string[] {
  const specValues = getSpecificationValues(stone.specs, [
    "dimension", "size", "measurement", "مقاس", "أبعاد", "ابعاد",
  ]);

  return uniqueValues([...specValues, ...offers.map((offer) => offer.dimensions)]);
}

function getLocalizedAvailability(value: string | null | undefined, language: Language): string {
  if (!value) return language === "AR" ? "غير محدد" : "Not specified";
  if (language === "EN") return value;

  const normalized = value.trim().toLocaleLowerCase().replace(/[\\s_-]+/g, " ");
  if (/^(unavailable|not available|out of stock|outofstock|sold out|sold|no|false|نفد المخزون|غير متوفر|غير متاحة|غير متاح|مباع)$/.test(normalized)) return "غير متوفر";
  if (/^(available|available now|in stock|instock|yes|true|active|متوفر|متاحة|متاح)$/.test(normalized)) return "متوفر";
  if (/^(on request|upon request|contact for availability|pre order|preorder|reserved|pending|حسب الطلب|عند الطلب|محجوز)$/.test(normalized)) return "حسب الطلب";

  // Do not leak unknown English status values into the Arabic interface.
  return "غير محدد";
}

export default function StoneCatalog({
  language,
  initialSearch = "",
  mode = "explore",
  initialFamily = "all",
  savedOnly = false,
  initialListingId,
}: StoneCatalogProps) {
  const isArabic = language === "AR";
  const t = translations[language];
  const isBuyMode = mode === "buy";
  const requestId = useRef(0);

  const [categories, setCategories] = useState<Category[]>([]);
  const [stones, setStones] = useState<Stone[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState("all");
  const [family, setFamily] = useState<CatalogFamily>(initialFamily);
  const [color, setColor] = useState("all");
  const [format, setFormat] = useState("all");
  const [origin, setOrigin] = useState("all");
  const [finish, setFinish] = useState("all");
  const [thickness, setThickness] = useState("all");
  const [dimension, setDimension] = useState("all");
  const [sellerRating, setSellerRating] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [sellerRatings, setSellerRatings] = useState<Record<string, { average: number; count: number }>>({});
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedStone, setSelectedStone] = useState<Stone | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sellerContacts, setSellerContacts] = useState<Record<string, SellerContact>>({});
  const [contactLoading, setContactLoading] = useState<Record<string, boolean>>({});
  const [contactErrors, setContactErrors] = useState<Record<string, string>>({});
  const [inquiryTarget, setInquiryTarget] = useState<Listing | null>(null);
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [inquiryQuantity, setInquiryQuantity] = useState("");
  const [inquiryNotice, setInquiryNotice] = useState("");
  const [inquirySaving, setInquirySaving] = useState(false);
  const [favoriteListingIds, setFavoriteListingIds] = useState<number[]>([]);
  const [favoriteBusyIds, setFavoriteBusyIds] = useState<number[]>([]);
  const [isTraderAccount, setIsTraderAccount] = useState(false);
  const [buyerRoleChecked, setBuyerRoleChecked] = useState(false);
  const canUseBuyerFeatures = isBuyMode && buyerRoleChecked && !isTraderAccount;
  const [favoriteNotice, setFavoriteNotice] = useState("");
  const [showSavedOnly, setShowSavedOnly] = useState(savedOnly);

  useEffect(() => {
    setShowSavedOnly(savedOnly);
  }, [savedOnly]);
  const [compareListings, setCompareListings] = useState<Listing[]>(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem("madar-compare-listings") || "[]");
      return Array.isArray(saved) ? saved.slice(0, 2) as Listing[] : [];
    } catch { return []; }
  });
  const [comparePage, setComparePage] = useState(() => window.location.pathname === "/compare");

  useEffect(() => {
    const syncComparisonRoute = () => setComparePage(window.location.pathname === "/compare");
    window.addEventListener("popstate", syncComparisonRoute);
    return () => window.removeEventListener("popstate", syncComparisonRoute);
  }, []);

  useEffect(() => {
    try {
      if (compareListings.length) sessionStorage.setItem("madar-compare-listings", JSON.stringify(compareListings.slice(0, 2)));
      else sessionStorage.removeItem("madar-compare-listings");
    } catch { /* Keep comparison usable for the current session if storage is unavailable. */ }
  }, [compareListings]);

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    let active = true;
    async function loadBuyerFeatures() {
      if (!supabase) { if (active) setBuyerRoleChecked(true); return; }
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!active) return;
      if (authError) {
        console.error("MADAR buyer role check:", authError);
        setIsTraderAccount(true);
        setBuyerRoleChecked(true);
        return;
      }
      if (!user) { setBuyerRoleChecked(true); return; }
      const { data: roles, error: rolesError } = await supabase.from("hf_account_roles").select("account_type").eq("user_id", user.id);
      if (!active) return;
      if (rolesError) {
        console.error("MADAR buyer role check:", rolesError);
        setIsTraderAccount(true);
        setBuyerRoleChecked(true);
        return;
      }
      const trader = (roles || []).some((row: {account_type:string}) => row.account_type === "trader");
      setIsTraderAccount(trader);
      setBuyerRoleChecked(true);
      if (trader) { setFavoriteListingIds([]); setShowSavedOnly(false); return; }
      const { data, error: savedError } = await supabase.from("hf_favorites").select("listing_id").eq("user_id", user.id);
      if (savedError) { console.error("MADAR saved offers:", savedError); return; }
      if (active) setFavoriteListingIds((data || []).map((row: {listing_id:number}) => Number(row.listing_id)));
    }
    void loadBuyerFeatures();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setFamily(initialFamily);
  }, [initialFamily]);

  const loadCatalog = useCallback(async () => {
    const currentRequest = ++requestId.current;
    const isCurrent = () => requestId.current === currentRequest;

    setLoading(true);
    setError("");

    if (!supabase) {
      setError(t.setupError);
      setLoading(false);
      return;
    }

    try {
      const [categoryResult, stoneResult] = await Promise.all([
        supabase
          .from("hf_categories")
          .select("id,name_ar,name_en")
          .eq("is_active", true)
          .order("sort_order"),
        supabase
          .from("hf_stone_types")
          .select("id,category_id,name_ar,name_en,slug,origin_country,description_ar,image_url,finishes,specs")
          .eq("is_active", true)
          .order("name_ar"),
      ]);

      if (!isCurrent()) return;

      if (categoryResult.error || stoneResult.error) {
        console.error("MADAR catalog error:", categoryResult.error || stoneResult.error);
        setError(t.error);
        return;
      }

      // Load active offers in pages to avoid Supabase's default row limit.
      const allListings: Listing[] = [];
      const pageSize = 500;
      let from = 0;

      while (true) {
        const { data, error: listingError } = await supabase
          .from("hf_listings")
          .select("id,stone_type_id,seller_id,title,material_name,material_type,color,pattern,origin,grade,description,finish,dimensions,thickness_cm,image_url,image_urls,video_urls,availability,price,currency,unit,quantity")
          .eq("status", "active")
          .order("id")
          .range(from, from + pageSize - 1);

        if (!isCurrent()) return;

        if (listingError) {
          console.error("MADAR listings error:", listingError);
          throw listingError;
        }

        const page = data ?? [];
        allListings.push(...page);

        if (page.length < pageSize) break;
        from += pageSize;
      }

      if (!isCurrent()) return;

      const referenceStones:Stone[] = stoneResult.data ?? [];
      const sellerProducts:Stone[] = allListings.filter((listing)=>!listing.stone_type_id).map((listing)=>({
        id:-listing.id,category_id:0,name_ar:listing.material_name||listing.title,name_en:listing.material_name||listing.title,
        slug:`seller-product-${listing.id}`,origin_country:listing.origin||null,description_ar:listing.description||null,
        image_url:listing.image_url||null,finishes:listing.finish?[listing.finish]:[],
        specs:{color:listing.color||"",pattern:listing.pattern||"",format:listing.material_type||"",grade:listing.grade||""}
      }));
      setCategories(categoryResult.data ?? []);
      setStones([...referenceStones,...sellerProducts]);
      setListings(allListings);
    } catch (err) {
      if (!isCurrent()) return;
      console.error("MADAR catalog loading error:", err);
      setError(t.error);
    } finally {
      if (isCurrent()) setLoading(false);
    }
  }, [t.error, t.setupError]);

  useEffect(() => {
    void loadCatalog();
    return () => {
      requestId.current += 1;
    };
  }, [loadCatalog]);

  // Build lookup maps once instead of filtering the full listings array
  // repeatedly for every stone card and every filter calculation.
  const listingsByStone = useMemo(() => {
    const map = new Map<number, Listing[]>();

    for (const listing of listings) {
      const key=listing.stone_type_id ?? -listing.id;
      const current = map.get(key);
      if (current) current.push(listing);
      else map.set(key, [listing]);
    }

    return map;
  }, [listings]);

  const categoriesById = useMemo(
    () => new Map(categories.map((item) => [item.id, item])),
    [categories]
  );

  const getOffers = useCallback(
    (stoneId: number) => listingsByStone.get(stoneId) ?? [],
    [listingsByStone]
  );

  useEffect(() => {
    if (!initialListingId || !listings.length || !stones.length) return;
    const targetListing = listings.find((listing) => listing.id === initialListingId);
    if (!targetListing) return;
    const targetStoneId = targetListing.stone_type_id ?? -targetListing.id;
    const targetStone = stones.find((stone) => stone.id === targetStoneId);
    if (targetStone) setSelectedStone(targetStone);
  }, [initialListingId, listings, stones]);

  const getCategoryName = useCallback((categoryId: number) => {
    const item = categoriesById.get(categoryId);
    if (!item) return t.stoneFallback;
    return isArabic ? item.name_ar : item.name_en || item.name_ar;
  }, [categoriesById, isArabic, t.stoneFallback]);

  const getStoneName = useCallback((stone: Stone) =>
    isArabic ? stone.name_ar : stone.name_en || stone.name_ar,
  [isArabic]);

  useEffect(() => {
    let active = true;
    const sellerIds = Array.from(new Set(listings.map((listing) => listing.seller_id).filter((id): id is string => Boolean(id))));
    if (!supabase || sellerIds.length === 0) { setSellerRatings({}); return; }
    void Promise.all(sellerIds.map(async (sellerId) => {
      const { data, error: ratingError } = await supabase!.rpc("hf_seller_rating_summary", { p_seller: sellerId });
      if (ratingError) return [sellerId, { average: 0, count: 0 }] as const;
      const summary = data?.[0];
      return [sellerId, { average: Number(summary?.avg_rating ?? 0), count: Number(summary?.review_count ?? 0) }] as const;
    })).then((rows) => { if (active) setSellerRatings(Object.fromEntries(rows)); });
    return () => { active = false; };
  }, [listings]);

  const colors = useMemo(() => uniqueValues(stones.flatMap((stone) => getStoneSpecList(stone, ["color", "لون"]))), [stones]);
  const formats = useMemo(() => uniqueValues(stones.flatMap((stone) => getStoneSpecList(stone, ["format", "formats", "shape", "شكل"]))), [stones]);

  const origins = useMemo(
    () => uniqueValues(stones.map((stone) => stone.origin_country)),
    [stones]
  );

  const finishes = useMemo(
    () => uniqueValues([
      ...stones.flatMap((stone) => stone.finishes ?? []),
      ...listings.map((listing) => listing.finish),
    ]),
    [stones, listings]
  );

  const thicknesses = useMemo(
    () => uniqueValues(stones.flatMap((stone) =>
      getThicknessValues(stone, getOffers(stone.id))
    )),
    [stones, getOffers]
  );

  const dimensions = useMemo(
    () => uniqueValues(stones.flatMap((stone) =>
      getDimensionValues(stone, getOffers(stone.id))
    )),
    [stones, getOffers]
  );

  const filteredStones = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return stones.filter((stone) => {
      const offers = getOffers(stone.id);

      if (isBuyMode && offers.length === 0) return false;
      if (canUseBuyerFeatures && showSavedOnly && !offers.some(offer => favoriteListingIds.includes(offer.id))) return false;

      const familyMatch = matchesCatalogFamily(stone, family);
      const categoryMatch = category === "all" || String(stone.category_id) === category;
      const colorMatch = color === "all" || getStoneSpecList(stone, ["color", "لون"]).includes(color);
      const formatMatch = format === "all" || getStoneSpecList(stone, ["format", "formats", "shape", "شكل"]).includes(format);
      const originMatch = origin === "all" || stone.origin_country === origin;
      const finishMatch =
        finish === "all" ||
        (stone.finishes ?? []).includes(finish) ||
        offers.some((offer) => offer.finish === finish);

      const thicknessMatch =
        thickness === "all" ||
        getThicknessValues(stone, offers).includes(thickness);

      const dimensionMatch =
        dimension === "all" ||
        getDimensionValues(stone, offers).includes(dimension);
      const sellerIds = offers.map((offer) => offer.seller_id).filter((id): id is string => Boolean(id));
      const ratingMatch = sellerRating === "all" || sellerIds.some((id) => { const rating = sellerRatings[id]; return rating && rating.count > 0 && rating.average >= Number(sellerRating); });
      const priceMatch = priceRange === "all" || offers.some((offer) => { const price = Number(offer.price); if (!Number.isFinite(price) || price <= 0) return false; if (priceRange === "under1000") return price < 1000; if (priceRange === "1000to5000") return price >= 1000 && price <= 5000; if (priceRange === "5000to10000") return price > 5000 && price <= 10000; return price > 10000; });

      const searchableText = [
        stone.name_ar,
        stone.name_en ?? "",
        stone.origin_country ?? "",
        stone.slug,
        stone.description_ar ?? "",
        ...Object.entries(stone.specs ?? {}).flatMap(([key, value]) => [
          key,
          getDisplayValue(value),
        ]),
        ...offers.flatMap((offer) => [
          offer.title,
          offer.material_name ?? "",
          offer.material_type ?? "",
          offer.color ?? "",
          offer.pattern ?? "",
          offer.origin ?? "",
          offer.finish ?? "",
          offer.dimensions ?? "",
        ]),
      ].join(" ").toLocaleLowerCase();

      return (
        familyMatch &&
        categoryMatch &&
        colorMatch &&
        formatMatch &&
        originMatch &&
        finishMatch &&
        thicknessMatch &&
        dimensionMatch &&
        (!isBuyMode || (ratingMatch && priceMatch)) &&
        (!query || searchableText.includes(query))
      );
    });
  }, [
    stones, getOffers, search, category, family, color, format, origin, finish,
    thickness, dimension, sellerRating, priceRange, sellerRatings, isBuyMode, showSavedOnly, favoriteListingIds,
  ]);

  async function revealSellerContact(sellerId: string) {
    if (!supabase) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setContactErrors((current) => ({ ...current, [sellerId]: t.signInContact }));
      return;
    }
    setContactLoading((current) => ({ ...current, [sellerId]: true }));
    setContactErrors((current) => ({ ...current, [sellerId]: "" }));
    const { data, error: contactError } = await supabase.rpc("hf_get_supplier_contact", { p_seller_id: sellerId });
    setContactLoading((current) => ({ ...current, [sellerId]: false }));
    if (contactError || !data?.length) {
      console.error("MADAR supplier contact:", contactError);
      setContactErrors((current) => ({ ...current, [sellerId]: t.contactError }));
      return;
    }
    setSellerContacts((current) => ({ ...current, [sellerId]: data[0] as SellerContact }));
  }

  async function toggleFavorite(offer: Listing) {
    if (!canUseBuyerFeatures || !supabase || favoriteBusyIds.includes(offer.id)) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setFavoriteNotice(t.signInSave); return; }
    setFavoriteBusyIds(current => [...current, offer.id]);
    setFavoriteNotice("");
    const isSaved = favoriteListingIds.includes(offer.id);
    if (isSaved) {
      const { error: deleteError } = await supabase.from("hf_favorites").delete().eq("user_id", user.id).eq("listing_id", offer.id);
      if (deleteError) { console.error("MADAR remove saved offer:", deleteError); setFavoriteNotice(t.inquiryError); }
      else setFavoriteListingIds(current => current.filter(id => id !== offer.id));
    } else {
      const { data: existing, error: checkError } = await supabase.from("hf_favorites").select("listing_id").eq("user_id", user.id).eq("listing_id", offer.id).limit(1);
      if (checkError) { console.error("MADAR check saved offer:", checkError); setFavoriteNotice(t.inquiryError); }
      else if (!existing?.length) {
        const { error: insertError } = await supabase.from("hf_favorites").insert({ user_id: user.id, listing_id: offer.id });
        if (insertError) { console.error("MADAR save offer:", insertError); setFavoriteNotice(t.inquiryError); }
        else setFavoriteListingIds(current => [...current, offer.id]);
      }
    }
    setFavoriteBusyIds(current => current.filter(id => id !== offer.id));
  }

  function toggleCompare(offer: Listing) {
    if (compareListings.some(item => item.id === offer.id)) {
      setCompareListings(current => current.filter(item => item.id !== offer.id));
      if (comparePage) { setComparePage(false); window.history.pushState({}, "", "/market"); }
      return;
    }
    if (compareListings.length === 0) {
      setCompareListings([offer]);
      setFavoriteNotice(t.compareFirstPrompt);
      return;
    }
    if (compareListings.length === 1) {
      if (compareListings[0].id === offer.id) { setFavoriteNotice(t.compareSecondPrompt); return; }
      setCompareListings([compareListings[0], offer]);
      setComparePage(true);
      window.history.pushState({}, "", "/compare");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setFavoriteNotice(t.compareLimit);
  }

  async function sendInquiry() {
    if (!supabase || !inquiryTarget || inquirySaving) return;
    if (inquiryMessage.trim().length < 3) { setInquiryNotice(t.inquiryError); return; }
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) { setInquiryNotice(t.inquiryLogin); return; }
    if (!inquiryTarget.seller_id || inquiryTarget.seller_id === user.id) {
      setInquiryNotice(t.inquiryError);
      return;
    }
    setInquirySaving(true);
    setInquiryNotice("");
    try {
      const { error: inquiryError } = await supabase.from("hf_inquiries").insert({
        listing_id: inquiryTarget.id,
        buyer_id: user.id,
        seller_id: inquiryTarget.seller_id,
        kind: "inquiry",
        message: inquiryMessage.trim(),
        quantity: inquiryQuantity.trim() ? Number(inquiryQuantity) : null
      });
      if (inquiryError) {
        console.error("MADAR inquiry insert failed:", { code: inquiryError.code, message: inquiryError.message, details: inquiryError.details, hint: inquiryError.hint });
        setInquiryNotice(t.inquiryError);
        return;
      }
      setInquiryNotice(t.inquirySent);
      setInquiryMessage("");
      setInquiryQuantity("");
    } catch (error) {
      console.error("MADAR inquiry unexpected error:", error);
      setInquiryNotice(t.inquiryError);
    } finally {
      setInquirySaving(false);
    }
  }

  function clearFilters() {
    setSearch("");
    setCategory("all");
    setFamily("all");
    setColor("all");
    setFormat("all");
    setOrigin("all");
    setFinish("all");
    setThickness("all");
    setDimension("all");
    setSellerRating("all");
    setPriceRange("all");
    setShowSavedOnly(false);
  }

  const hasActiveFilters =
    search.trim() !== "" ||
    category !== "all" || family !== "all" || color !== "all" || format !== "all" ||
    origin !== "all" ||
    finish !== "all" ||
    thickness !== "all" ||
    dimension !== "all" || sellerRating !== "all" || priceRange !== "all";

  if (loading) {
    return (
      <section className="stone-catalog" dir={isArabic ? "rtl" : "ltr"} lang={isArabic ? "ar" : "en"}>
        <div className="catalog-status">
          <span className="catalog-loading-icon"><RefreshCw size={22} /></span>
          {isBuyMode ? (isArabic ? "جارٍ تحميل المنتجات..." : "Loading products...") : t.loading}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="stone-catalog" dir={isArabic ? "rtl" : "ltr"} lang={isArabic ? "ar" : "en"}>
        <div className="catalog-status catalog-error">
          <p>{isBuyMode ? (isArabic ? "تعذر تحميل المنتجات. حاول مرة أخرى." : "Unable to load products. Please try again.") : error}</p>
          <button className="catalog-retry-button" type="button" onClick={() => void loadCatalog()}>
            <RefreshCw size={16} />
            {t.retry}
          </button>
        </div>
      </section>
    );
  }

  if (comparePage && compareListings.length === 2) {
    const comparisonRows = [
      { label: t.price, value: (item: Listing) => formatListingPrice(item.price, item.currency, item.unit, language) },
      { label: isArabic ? "نوع الخامة" : "Material", value: (item: Listing) => getLocalizedValue(item.material_type || t.notSpecified, language) },
      { label: isArabic ? "اللون" : "Color", value: (item: Listing) => getLocalizedValue(item.color || t.notSpecified, language) },
      { label: isArabic ? "النقشة" : "Pattern", value: (item: Listing) => getLocalizedValue(item.pattern || t.notSpecified, language) },
      { label: t.origin, value: (item: Listing) => getLocalizedOrigin(item.origin, language) || t.notSpecified },
      { label: isArabic ? "الفرز" : "Grade", value: (item: Listing) => getLocalizedValue(item.grade || t.notSpecified, language) },
      { label: t.offerFinish, value: (item: Listing) => getLocalizedValue(item.finish || t.notSpecified, language) },
      { label: t.thickness, value: (item: Listing) => item.thickness_cm ? String(item.thickness_cm) + (isArabic ? " سم" : " cm") : t.notSpecified },
      { label: t.offerDimensions, value: (item: Listing) => item.dimensions || t.notSpecified },
      { label: t.quantity, value: (item: Listing) => item.quantity == null ? t.notSpecified : String(item.quantity) },
      { label: t.availability, value: (item: Listing) => getLocalizedAvailability(item.availability, language) },
    ];
    const comparisonDifferences = new Set(
      comparisonRows
        .filter((row) => row.value(compareListings[0]) !== row.value(compareListings[1]))
        .map((row) => row.label)
    );
    return (
      <main className="stone-comparison-page" dir={isArabic ? "rtl" : "ltr"}>
        <div className="stone-comparison-shell">
          <header className="stone-comparison-header">
            <button type="button" className="stone-comparison-back" onClick={() => { setComparePage(false); window.history.pushState({}, "", "/market"); window.scrollTo({ top: 0, behavior: "smooth" }); }}><ChevronLeft size={17}/>{t.compareBackMarket}</button>
            <span className="stone-comparison-brand">MADAR <i/> {t.compare}</span>
          </header>
          <section className="stone-comparison-intro">
            <span className="catalog-eyebrow">{isArabic ? "MADAR / ذكاء المنتجات" : "MADAR / PRODUCT INTELLIGENCE"}</span>
            <h1>{t.comparePageTitle}</h1>
            <p>{t.compareSelectedCount}: 2 / 2 · {isArabic ? "قارن المواصفات والأسعار والاختلافات قبل اتخاذ قرارك." : "Compare specifications, prices and differences before deciding."}</p>
          </section>
          <section className="stone-comparison-products">
            {compareListings.map((item,index) => (
              <article className="stone-comparison-product" key={item.id}>
                <div className="stone-comparison-product-image"><MadarImageFallback src={item.image_url || (item.image_urls?.[0] ?? null)} variant="product" alt={item.title}/><span>{isArabic ? (index===0 ? "المنتج الأول" : "المنتج الثاني") : (index===0 ? "PRODUCT ONE" : "PRODUCT TWO")}</span></div>
                <div className="stone-comparison-product-copy"><h2>{item.material_name || item.title}</h2><p>{[item.material_type,item.finish,getLocalizedOrigin(item.origin,language)].filter(Boolean).join(" · ") || t.notSpecified}</p><strong>{formatListingPrice(item.price,item.currency,item.unit,language)}</strong><small>{getLocalizedAvailability(item.availability,language)}</small><button type="button" className="stone-comparison-replace" onClick={() => { const remaining=compareListings[1-index]; setCompareListings([remaining]); setComparePage(false); window.history.pushState({}, "", "/market"); window.scrollTo({top:0,behavior:"smooth"}); }}>{isArabic ? "استبدال هذا المنتج" : "Replace this product"}</button></div>
              </article>
            ))}
          </section>
          <section className="stone-comparison-specs">
            <div className="stone-comparison-section-title"><div><span className="catalog-eyebrow">{isArabic ? "مقارنة جنبًا إلى جنب" : "SIDE BY SIDE"}</span><h2>{t.compareDifference}</h2></div><span>02 / 02</span></div>
            <div className="stone-comparison-table">
              <div className="stone-comparison-labels"><strong>{isArabic ? "المواصفة" : "SPECIFICATION"}</strong>{comparisonRows.map(row=><span key={row.label}>{row.label}</span>)}</div>
              {compareListings.map(item => <div className="stone-comparison-values" key={item.id}><strong>{item.material_name || item.title}</strong>{comparisonRows.map(row=><span key={row.label} className={comparisonDifferences.has(row.label) ? "is-different" : ""}>{row.value(item)}</span>)}</div>)}
            </div>
          </section>
          <footer className="stone-comparison-footer">
            <button type="button" className="stone-comparison-secondary" onClick={() => { setCompareListings([compareListings[0]]); setComparePage(false); window.history.pushState({}, "", "/market"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{t.compareChangeSecond}</button>
            <button type="button" className="stone-comparison-primary" onClick={() => { setCompareListings([]); setComparePage(false); window.history.pushState({}, "", "/market"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{t.clearCompare}</button>
          </footer>
        </div>
      </main>
    );
  }

  return (
    <section className="stone-catalog" dir={isArabic ? "rtl" : "ltr"} lang={isArabic ? "ar" : "en"}>
      <div className="catalog-heading">
        <span className="catalog-eyebrow">{isBuyMode ? (isArabic ? "MADAR / سوق المنتجات" : "MADAR / PRODUCT MARKETPLACE") : t.eyebrow}</span>
        <h2>{isBuyMode ? (isArabic ? "منتجات ومعارض التجار" : "Trader Products & Showrooms") : t.title}</h2>
        <p>{isBuyMode ? t.buyDescription : t.exploreDescription}</p>
        {!isBuyMode && <p className="catalog-classification-note">{t.classificationNote}</p>}
        <div className="catalog-mode-indicator">
          {isBuyMode ? <><ShoppingBag size={16} /><span>{t.buyMode}</span></> : <><Compass size={16} /><span>{t.exploreMode}</span></>}
        </div>
      </div>

      {!isBuyMode && <div className="catalog-family-tabs" role="group" aria-label={isArabic ? "أقسام الخامات" : "Material collections"}>
        {([
          ["all", t.familyAll],
          ["egyptian-marble", t.familyEgyptianMarble],
          ["imported-marble", t.familyImportedMarble],
          ["egyptian-granite", t.familyEgyptianGranite],
          ["imported-granite", t.familyImportedGranite],
          ["quartz", t.familyQuartz],
        ] as [CatalogFamily, string][]).map(([value, label]) => (
          <button key={value} type="button" className={family === value ? "active" : ""} aria-pressed={family === value} onClick={() => setFamily(value)}>
            {label}
          </button>
        ))}
      </div>}

      <div className="catalog-filter-panel">
        <div className="catalog-filter-heading">
          <div className="catalog-filter-title">
            <SlidersHorizontal size={19} />
            <h3>{t.filterTitle}</h3>
          </div>
          <button
            type="button"
            className="catalog-filter-toggle"
            onClick={() => setFiltersOpen((value) => !value)}
            aria-expanded={filtersOpen}
          >
            {filtersOpen ? t.hideFilters : t.showFilters}
            <ChevronDown size={17} style={{
              transform: filtersOpen ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.2s ease",
            }} />
          </button>
        </div>

        <div className="catalog-search">
          <Search size={20} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t.search}
            aria-label={t.search}
          />
          {search && (
            <button
              type="button"
              className="catalog-clear-button"
              onClick={() => setSearch("")}
              aria-label={t.clear}
              title={t.clear}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {filtersOpen && (
          <div className="catalog-filters">
            {isBuyMode && <>
              <select value={sellerRating} onChange={(event) => setSellerRating(event.target.value)} aria-label={isArabic ? "تقييم التجار" : "Trader rating"}>
                <option value="all">{isArabic ? "كل تقييمات التجار" : "All trader ratings"}</option>
                <option value="4.5">{isArabic ? "4.5 نجمة فأعلى" : "4.5 stars & up"}</option>
                <option value="4">{isArabic ? "4 نجوم فأعلى" : "4 stars & up"}</option>
                <option value="3">{isArabic ? "3 نجوم فأعلى" : "3 stars & up"}</option>
              </select>
              <select value={priceRange} onChange={(event) => setPriceRange(event.target.value)} aria-label={isArabic ? "السعر" : "Price"}>
                <option value="all">{isArabic ? "كل الأسعار" : "All prices"}</option>
                <option value="under1000">{isArabic ? "أقل من 1,000" : "Under 1,000"}</option>
                <option value="1000to5000">{isArabic ? "من 1,000 إلى 5,000" : "1,000–5,000"}</option>
                <option value="5000to10000">{isArabic ? "من 5,000 إلى 10,000" : "5,000–10,000"}</option>
                <option value="over10000">{isArabic ? "أكثر من 10,000" : "Over 10,000"}</option>
              </select>
            </>}
            {!isBuyMode && <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label={t.category}>
              <option value="all">{t.allCategories}</option>
              {categories.map((item) => (
                <option key={item.id} value={String(item.id)}>
                  {isArabic ? item.name_ar : item.name_en || item.name_ar}
                </option>
              ))}
            </select>}

            {!isBuyMode && <>
            <select value={color} onChange={(event) => setColor(event.target.value)} aria-label={t.color}>
              <option value="all">{t.allColors}</option>
              {colors.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>

            <select value={format} onChange={(event) => setFormat(event.target.value)} aria-label={t.format}>
              <option value="all">{t.allFormats}</option>
              {formats.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>

            <select value={origin} onChange={(event) => setOrigin(event.target.value)} aria-label={t.origin}>
              <option value="all">{t.allOrigins}</option>
              {origins.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>

            <select value={finish} onChange={(event) => setFinish(event.target.value)} aria-label={t.finish}>
              <option value="all">{t.allFinishes}</option>
              {finishes.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>

            <select value={thickness} onChange={(event) => setThickness(event.target.value)} aria-label={t.thickness}>
              <option value="all">{t.allThicknesses}</option>
              {thicknesses.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>

            <select value={dimension} onChange={(event) => setDimension(event.target.value)} aria-label={t.dimension}>
              <option value="all">{t.allDimensions}</option>
              {dimensions.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            </>}

          </div>
        )}

        {hasActiveFilters && (
          <button type="button" className="catalog-reset-filters" onClick={clearFilters}>
            <RefreshCw size={14} />
            {t.clearFilters}
          </button>
        )}
      </div>

      <div className="catalog-results">
        <span><Gem size={16} />{filteredStones.length} {t.results}</span>
        {canUseBuyerFeatures && !savedOnly && <button type="button" className={showSavedOnly?"stone-saved-filter is-active":"stone-saved-filter"} onClick={()=>setShowSavedOnly(value=>!value)}><Heart size={15} fill={showSavedOnly?"currentColor":"none"}/>{isArabic?"العروض المحفوظة":"Saved offers"}</button>}
      </div>
      {compareListings.length > 0 && <div className="stone-compare-bar" role="status" aria-live="polite">
        <span><GitCompareArrows size={17}/>{compareListings.length}/2 {t.compare}</span>
        <div>{compareListings.map((item,index)=><span key={item.id}>{index===0 ? (isArabic ? "الأول: " : "First: ")}{item.material_name || item.title}</span>)}</div>
        <span className="stone-compare-hint">{compareListings.length === 1 ? (isArabic ? "تم تثبيت المنتج الأول. اختر المنتج الثاني من السوق." : t.compareFirstPrompt) : t.compareSelected}</span>
        {compareListings.length === 1 && <button type="button" className="stone-compare-next" onClick={() => document.querySelector(".stone-grid")?.scrollIntoView({behavior:"smooth",block:"start"})}>{isArabic ? "اختيار المنتج الثاني" : "Choose second product"}</button>}
        {compareListings.length === 2 && <button type="button" className="stone-compare-next" onClick={() => { setComparePage(true); window.history.pushState({}, "", "/compare"); window.scrollTo({top:0,behavior:"smooth"}); }}>{isArabic ? "عرض المقارنة" : "View comparison"}</button>}
        <button type="button" className="stone-compare-clear" onClick={()=>{setCompareListings([]);setComparePage(false);if(window.location.pathname==="/compare")window.history.pushState({}, "", "/market");}}>{t.clearCompare}</button>
      </div>}

      <div className="stone-grid">
        {filteredStones.map((stone) => {
          const offers = getOffers(stone.id);
          const image = stone.image_url || offers.find((offer) => offer.image_url)?.image_url;
          const specifications = Object.entries(stone.specs ?? {})
            .map(([key, value]) => ({ key, value: getDisplayValue(value) }))
            .filter((item) => item.value && !item.key.endsWith("_url") && !/thickness|thick|gauge|سُمك|سمك|تخانة|السماكة/i.test(item.key))
            .slice(0, 4);

          return (
            <article className="stone-card" key={stone.id}>
              <div className="stone-card-image">
<MadarImageFallback src={image || null} variant="product" alt={getStoneName(stone)} className="stone-image-placeholder" />
                <span className="stone-category-tag">{getCategoryName(stone.category_id)}</span>
                {isBuyMode && (
                  <span className="stone-offer-count"><ShoppingBag size={13} />{offers.length}</span>
                )}
                <button
                  type="button"
                  className="stone-image-expand"
                  onClick={() => setSelectedStone(stone)}
                  aria-label={t.viewDetails}
                  title={t.viewDetails}
                >
                  <Maximize2 size={17} />
                </button>
              </div>

              <div className="stone-card-content">
                <h3>{getStoneName(stone)}</h3>
                <p className="stone-english">{isArabic ? stone.name_en || stone.slug : stone.slug}</p>

                {stone.origin_country && (
                  <div className="stone-detail">
                    <MapPin size={15} />
                    <span>{t.originLabel}: {getLocalizedOrigin(stone.origin_country, language)}</span>
                  </div>
                )}
                {getStoneSpecList(stone, ["colors", "color", "لون"]).length > 0 && (
                  <div className="stone-detail">
                    <span className="stone-detail-dot" />
                    <span>{isArabic ? "الألوان" : "Colours"}: {getStoneSpecList(stone, ["colors", "color", "لون"]).map((value) => getLocalizedValue(value, language)).join("، ")}</span>
                  </div>
                )}
                {getStoneSpecList(stone, ["formats", "format", "shape", "شكل"]).length > 0 && (
                  <div className="stone-detail stone-format-detail">
                    <Layers3 size={15} />
                    <span>{isArabic ? "الأشكال" : "Formats"}: {getStoneSpecList(stone, ["formats", "format", "shape", "شكل"]).map((value) => getLocalizedValue(value, language)).join("، ")}</span>
                  </div>
                )}

                {stone.finishes && stone.finishes.length > 0 && (
                  <div className="stone-detail">
                    <Layers3 size={15} />
                    <span>
                      {t.finishes}: {stone.finishes.slice(0, 3).map((value) => getLocalizedValue(value, language)).join("، ")}
                      {stone.finishes.length > 3 ? "..." : ""}
                    </span>
                  </div>
                )}

                {specifications.length > 0 && (
                  <div className="stone-card-brief">
                    {specifications.slice(0, 2).map((item) => (
                      <span key={item.key}>{getSpecificationLabel(item.key, language)}: {getLocalizedValue(item.value, language)}</span>
                    ))}
                  </div>
                )}

                <div className="stone-card-footer">
                  <span className="stone-offers-label">
                    {offers.length ? `${offers.length} ${t.offers}` : t.noOffers}
                  </span>
                  {isBuyMode && offers[0] && <button type="button" className={compareListings.some(item=>item.id===offers[0].id)?"stone-card-compare is-compared":"stone-card-compare"} onClick={()=>toggleCompare(offers[0])}><GitCompareArrows size={14}/>{compareListings.some(item=>item.id===offers[0].id)?t.removeCompare:t.compare}</button>}
                  <button
                    type="button"
                    className="stone-details-button"
                    onClick={() => setSelectedStone(stone)}
                  >
                    {t.viewDetails}
                    {isArabic ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {filteredStones.length === 0 && (
        <div className="catalog-status">
          <Gem size={30} />
          <p>{isBuyMode && stones.length > 0 ? t.noBuyResults : t.noResults}</p>
          {hasActiveFilters && (
            <button type="button" className="catalog-retry-button" onClick={clearFilters}>
              {t.clearFilters}
            </button>
          )}
        </div>
      )}

      {inquiryTarget && (
        <div className="stone-modal-overlay" onClick={() => setInquiryTarget(null)} role="presentation">
          <div className="stone-inquiry-modal" role="dialog" aria-modal="true" aria-label={t.inquiry} onClick={(event) => event.stopPropagation()}>
            <button type="button" className="stone-modal-close" onClick={() => setInquiryTarget(null)} aria-label={t.close}><X size={20}/></button>
            <h3>{t.inquiry}</h3><p>{inquiryTarget.title}</p>
            <label>{t.inquiryMessage}<textarea rows={4} maxLength={2000} value={inquiryMessage} onChange={(event) => setInquiryMessage(event.target.value)} /></label>
            <label>{t.inquiryQuantity}<input type="number" min="0.01" step="0.01" value={inquiryQuantity} onChange={(event) => setInquiryQuantity(event.target.value)} /></label>
            {inquiryNotice && <p className="stone-inquiry-notice" role="status">{inquiryNotice}</p>}
            <div className="stone-inquiry-actions"><button type="button" className="stone-contact-button" disabled={inquirySaving} onClick={() => void sendInquiry()}>{inquirySaving ? t.loading : t.sendInquiry}</button><button type="button" className="stone-inquiry-cancel" onClick={() => setInquiryTarget(null)}>{t.cancelInquiry}</button></div>
          </div>
        </div>
      )}
      {favoriteNotice && <div className="stone-catalog-notice" role="status">{favoriteNotice}<button type="button" onClick={()=>setFavoriteNotice("")}><X size={14}/></button></div>}
      {selectedStone && (
        <div className="stone-modal-overlay" onClick={() => setSelectedStone(null)} role="presentation">
          <div
            className="stone-modal"
            role="dialog"
            aria-modal="true"
            aria-label={t.details}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="stone-modal-header">
              <div>
                <span className="catalog-eyebrow">{t.eyebrow}</span>
                <h2>{getStoneName(selectedStone)}</h2>
              </div>
              <button
                type="button"
                className="stone-modal-close"
                onClick={() => setSelectedStone(null)}
                aria-label={t.close}
              >
                <X size={21} />
              </button>
            </div>

            {(() => {
              const offers = getOffers(selectedStone.id);
              const image = selectedStone.image_url || offers.find((offer) => offer.image_url)?.image_url;
              const specs = Object.entries(selectedStone.specs ?? {})
                .map(([key, value]) => ({ key, value: getDisplayValue(value) }))
                .filter((item) => item.value && !item.key.endsWith("_url") && !/thickness|thick|gauge|سُمك|سمك|تخانة|السماكة/i.test(item.key));
              const stoneDimensions = getDimensionValues(selectedStone, offers);
              const stoneThicknesses = getThicknessValues(selectedStone, offers);

              return (
                <>
                  <div className="stone-modal-image">
                    <MadarImageFallback src={image || null} variant="product" alt={getStoneName(selectedStone)} />
                  </div>

                  <div className="stone-modal-body">
                    <span className="stone-category-tag">{getCategoryName(selectedStone.category_id)}</span>

                    {selectedStone.origin_country && (
                      <div className="stone-detail">
                        <MapPin size={16} />
                        <span>{t.originLabel}: {getLocalizedOrigin(selectedStone.origin_country, language)}</span>
                      </div>
                    )}

                    {selectedStone.description_ar && (
                      <p className="stone-modal-description">{selectedStone.description_ar}</p>
                    )}

                    <h3>{t.specifications}</h3>
                    <div className="stone-modal-specs">
                      {selectedStone.finishes && selectedStone.finishes.length > 0 && (
                        <div className="stone-modal-spec-item">
                          <span>{t.finishes}</span>
                          <strong>{selectedStone.finishes.join("، ")}</strong>
                        </div>
                      )}
                      {stoneThicknesses.length > 0 && (
                        <div className="stone-modal-spec-item">
                          <span>{t.thickness}</span>
                          <strong>{stoneThicknesses.join(" / ")}</strong>
                        </div>
                      )}
                      {stoneDimensions.length > 0 && (
                        <div className="stone-modal-spec-item">
                          <span>{t.dimensions}</span>
                          <strong>{stoneDimensions.join(" / ")}</strong>
                        </div>
                      )}
                      {specs.map((item) => (
                        <div className="stone-modal-spec-item" key={item.key}>
                          <span>{getSpecificationLabel(item.key, language)}</span>
                          <strong>{item.value}</strong>
                        </div>
                      ))}
                    </div>
                    {(typeof selectedStone.specs?.classification_reference_url === "string" || typeof selectedStone.specs?.trade_reference_url === "string") && (
                      <div className="stone-source-links">
                        {typeof selectedStone.specs?.classification_reference_url === "string" && (
                          <a className="stone-source-link" href={selectedStone.specs.classification_reference_url} target="_blank" rel="noreferrer">
                            {t.reference}
                          </a>
                        )}
                        {typeof selectedStone.specs?.trade_reference_url === "string" && (
                          <a className="stone-source-link" href={selectedStone.specs.trade_reference_url} target="_blank" rel="noreferrer">
                            {t.tradeReference}
                          </a>
                        )}
                      </div>
                    )}

                    <h3>{t.availableOffers}</h3>
                    {offers.length > 0 ? (
                      <div className="stone-modal-offers">
                        {offers.map((offer) => (
                          <div className="stone-modal-offer" key={offer.id}>
                            <div className="stone-modal-offer-media">
                              {(offer.image_urls?.length ? offer.image_urls : offer.image_url ? [offer.image_url] : []).map((url,index)=><MadarImageFallback key={`${offer.id}-image-${index}`} src={url} variant="gallery" alt={`${offer.title} ${index+1}`} />)}
                              {(offer.video_urls??[]).map((url,index)=><video key={`${offer.id}-video-${index}`} src={url} controls playsInline preload="metadata" aria-label={`${offer.title} video ${index+1}`} />)}
                              {!(offer.image_urls?.length||offer.image_url||offer.video_urls?.length)&&<MadarImageFallback variant="product" alt={offer.title} />}
                            </div>
                            <div className="stone-modal-offer-info">
                              <strong>{offer.title}</strong>
                              <span>{t.offerFinish}: {offer.finish || t.notSpecified}</span>
                              <span>{t.price}: {formatListingPrice(offer.price, offer.currency, offer.unit, language)}</span>
                              {offer.quantity !== null && <span>{t.quantity}: {Number(offer.quantity).toLocaleString(isArabic ? "ar-EG" : "en-US")} {offer.unit || ""}</span>}
                              <span>{t.thickness}: {offer.thickness_cm ? `${Number(offer.thickness_cm).toLocaleString(isArabic ? "ar-EG" : "en-US")} سم` : t.notSpecified}</span><span>{t.offerDimensions}: {offer.dimensions || t.notSpecified}</span>
                              <span>{t.availability}: {getLocalizedAvailability(offer.availability, language)}</span>
                              {offer.seller_id && (
                                <div className="stone-seller-contact">
                                  <button type="button" className="stone-contact-button" disabled={contactLoading[offer.seller_id]} onClick={() => void revealSellerContact(offer.seller_id!)}>
                                    <MessageCircle size={15} /> {contactLoading[offer.seller_id] ? t.loading : t.contactSeller}
                                  </button>
                                  {contactErrors[offer.seller_id] && <small role="status">{contactErrors[offer.seller_id]}</small>}
                                  {sellerContacts[offer.seller_id] && (
                                    <div className="stone-seller-contact-details">
                                      <strong>{sellerContacts[offer.seller_id].business_name || t.offerName}</strong>
                                      <span>{[sellerContacts[offer.seller_id].city, sellerContacts[offer.seller_id].governorate].filter(Boolean).join("، ")}</span>
                                      {(sellerContacts[offer.seller_id].phone || sellerContacts[offer.seller_id].whatsapp) && (
                                        <div className="stone-seller-phone-row">
                                          <a className="stone-seller-phone-link" href={`tel:${(sellerContacts[offer.seller_id].phone || sellerContacts[offer.seller_id].whatsapp)!.replace(/[^0-9+]/g, "")}`}><Phone size={14}/><bdi>{sellerContacts[offer.seller_id].phone || sellerContacts[offer.seller_id].whatsapp}</bdi></a>
                                          <button type="button" className="stone-seller-copy-phone" onClick={async () => { try { await navigator.clipboard.writeText(sellerContacts[offer.seller_id!].phone || sellerContacts[offer.seller_id!].whatsapp || ""); setContactErrors((current) => ({ ...current, [offer.seller_id!]: isArabic ? "تم نسخ رقم التاجر." : "Trader phone number copied." })); } catch { setContactErrors((current) => ({ ...current, [offer.seller_id!]: isArabic ? "تعذر نسخ الرقم." : "Could not copy phone number." })); } }}><Copy size={13}/>{isArabic ? "نسخ الرقم" : "Copy number"}</button>
                                        </div>
                                      )}
                                      {sellerContacts[offer.seller_id].whatsapp && (
                                        <a href={sellerWhatsAppUrl(sellerContacts[offer.seller_id].whatsapp!)} target="_blank" rel="noopener noreferrer"><MessageCircle size={14} /> {t.whatsapp}</a>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )}
                              <div className="stone-offer-actions">
                                {canUseBuyerFeatures && <button type="button" className={favoriteListingIds.includes(offer.id)?"stone-offer-action is-saved":"stone-offer-action"} disabled={favoriteBusyIds.includes(offer.id)} onClick={()=>void toggleFavorite(offer)}><Heart size={14} fill={favoriteListingIds.includes(offer.id)?"currentColor":"none"}/>{favoriteListingIds.includes(offer.id)?t.removeSaved:t.saveOffer}</button>}
                                <button type="button" className={compareListings.some(item=>item.id===offer.id)?"stone-offer-action is-compared":"stone-offer-action"} onClick={()=>toggleCompare(offer)}><GitCompareArrows size={14}/>{compareListings.some(item=>item.id===offer.id)?t.removeCompare:t.compare}</button>
                                {canUseBuyerFeatures && offer.seller_id && <button type="button" className="stone-inquiry-open" onClick={() => { setInquiryTarget(offer); setInquiryNotice(""); }}>{t.inquiry}</button>}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="stone-modal-empty">{t.noOffers}</p>
                    )}

                    {Array.from(new Set(offers.map((offer) => offer.seller_id).filter((id): id is string => Boolean(id)))).map((sellerId) => (
                      <MerchantReviews key={sellerId} sellerId={sellerId} language={language} />
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </section>
  );
}
