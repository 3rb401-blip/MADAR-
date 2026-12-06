
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Gem,
  MapPin,
  Ruler,
} from "lucide-react";
import { supabase } from "../lib/supabase";

type Language = "AR" | "EN";

type Category = {
  id: number;
  name_ar: string;
  name_en: string;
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

type Listing = {
  id: number;
  stone_type_id: number;
  title: string;
  finish: string | null;
  dimensions: string | null;
  image_url: string | null;
  availability: string | null;
};

type Props = {
  language: Language;
  initialSearch?: string;
};

const text = {
  AR: {
    loading: "جارٍ تحميل كتالوج MADAR...",
    databaseError: "يرجى إعداد اتصال قاعدة البيانات أولاً.",
    loadError: "تعذر تحميل بيانات الكتالوج.",
    heading: "اكتشف عالم الخامات",
    description:
      "ابحث عن الرخام والجرانيت وجميع أنواع الأحجار ومواصفاتها وعروض الموردين.",
    search: "ابحث باسم الخامة أو بالإنجليزية...",
    category: "تصنيف الخامة",
    allCategories: "كل التصنيفات",
    origin: "بلد المنشأ",
    allOrigins: "كل المناشئ",
    stoneCount: "خامة",
    originLabel: "المنشأ:",
    finishes: "التشطيبات:",
    offers: "عرض من الموردين",
    noOffers: "لا توجد عروض منشورة حاليًا",
    noResults: "لا توجد خامات مطابقة للبحث.",
    stones: "أحجار",
  },
  EN: {
    loading: "Loading MADAR catalog...",
    databaseError: "Please configure the database connection first.",
    loadError: "Unable to load catalog data.",
    heading: "Discover Stone Materials",
    description:
      "Explore marble, granite, and other stone types, specifications, and supplier listings.",
    search: "Search by stone name...",
    category: "Stone category",
    allCategories: "All Categories",
    origin: "Country of Origin",
    allOrigins: "All Origins",
    stoneCount: "materials",
    originLabel: "Origin:",
    finishes: "Finishes:",
    offers: "supplier listings",
    noOffers: "No listings published yet",
    noResults: "No matching materials found.",
    stones: "Stones",
  },
};

const countryNames: Record<string, string> = {
  مصر: "Egypt",
  تركيا: "Turkey",
  إيطاليا: "Italy",
  اليونان: "Greece",
  الهند: "India",
  الصين: "China",
  إسبانيا: "Spain",
  البرازيل: "Brazil",
  إيران: "Iran",
  البرتغال: "Portugal",
  مصرية: "Egyptian",
  تركية: "Turkish",
  إيطالية: "Italian",
};

const finishNames: Record<string, string> = {
  لامع: "Polished",
  مطفي: "Honed",
  مصقول: "Polished",
  مشطوف: "Bush Hammered",
  محروق: "Flamed",
  جلد: "Leather",
  رملي: "Sandblasted",
  فرش: "Brushed",
};

export default function StoneCatalog({
  language,
  initialSearch = "",
}: Props) {
  const isArabic = language === "AR";
  const t = text[language];

  const [categories, setCategories] = useState<Category[]>([]);
  const [stones, setStones] = useState<Stone[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState("all");
  const [origin, setOrigin] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    let active = true;

    async function loadCatalog() {
      if (!supabase) {
        setError(t.databaseError);
        setLoading(false);
        return;
      }

      const [categoryResult, stoneResult, listingResult] =
        await Promise.all([
          supabase
            .from("hf_categories")
            .select("id,name_ar,name_en")
            .eq("is_active", true)
            .order("sort_order"),

          supabase
            .from("hf_stone_types")
            .select(
              "id,category_id,name_ar,name_en,slug,origin_country,description_ar,image_url,finishes,specs"
            )
            .eq("is_active", true)
            .order("name_ar"),

          supabase
            .from("hf_listings")
            .select(
              "id,stone_type_id,title,finish,dimensions,image_url,availability"
            )
            .eq("status", "active"),
        ]);

      if (!active) return;

      if (categoryResult.error || stoneResult.error) {
        setError(t.loadError);
        setLoading(false);
        return;
      }

      setCategories(categoryResult.data ?? []);
      setStones(stoneResult.data ?? []);
      setListings(listingResult.data ?? []);
      setLoading(false);
    }

    loadCatalog();

    return () => {
      active = false;
    };
  }, [t.databaseError, t.loadError]);

  const origins = useMemo(
    () =>
      Array.from(
        new Set(
          stones
            .map((stone) => stone.origin_country)
            .filter((value): value is string => Boolean(value))
        )
      ),
    [stones]
  );

  const filteredStones = useMemo(() => {
    const query = search.trim().toLowerCase();

    return stones.filter((stone) => {
      const categoryMatch =
        category === "all" ||
        String(stone.category_id) === category;

      const originMatch =
        origin === "all" || stone.origin_country === origin;

      const searchableText = [
        stone.name_ar,
        stone.name_en ?? "",
        stone.origin_country ?? "",
        stone.slug,
      ]
        .join(" ")
        .toLowerCase();

      return (
        categoryMatch &&
        originMatch &&
        (!query || searchableText.includes(query))
      );
    });
  }, [stones, search, category, origin]);

  function getOffers(stoneId: number) {
    return listings.filter(
      (listing) => listing.stone_type_id === stoneId
    );
  }

  function getCategoryName(item: Category | undefined) {
    if (!item) return t.stones;
    return isArabic ? item.name_ar : item.name_en || item.name_ar;
  }

  function getOriginName(value: string) {
    return isArabic ? value : countryNames[value] || value;
  }

  function getFinishNames(values: string[]) {
    return isArabic
      ? values.join("، ")
      : values.map((value) => finishNames[value] || value).join(", ");
  }

  if (loading) {
    return (
      <section className="stone-catalog" dir={isArabic ? "rtl" : "ltr"}>
        <p className="catalog-status">{t.loading}</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="stone-catalog" dir={isArabic ? "rtl" : "ltr"}>
        <p className="catalog-status">{error}</p>
      </section>
    );
  }

  return (
    <section
      className="stone-catalog"
      dir={isArabic ? "rtl" : "ltr"}
      lang={language.toLowerCase()}
    >
      <div className="catalog-heading">
        <span className="catalog-eyebrow">MADAR STONE CATALOG</span>
        <h2>{t.heading}</h2>
        <p>{t.description}</p>
      </div>

      <div className="catalog-filters">
        <div className="catalog-search">
          <Search size={20} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t.search}
            aria-label={t.search}
          />
        </div>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label={t.category}
        >
          <option value="all">{t.allCategories}</option>
          {categories.map((item) => (
            <option key={item.id} value={String(item.id)}>
              {getCategoryName(item)}
            </option>
          ))}
        </select>

        <select
          value={origin}
          onChange={(event) => setOrigin(event.target.value)}
          aria-label={t.origin}
        >
          <option value="all">{t.allOrigins}</option>
          {origins.map((item) => (
            <option key={item} value={item}>
              {getOriginName(item)}
            </option>
          ))}
        </select>
      </div>

      <div className="catalog-results">
        <span>
          <SlidersHorizontal size={16} />
          {filteredStones.length} {t.stoneCount}
        </span>
      </div>

      <div className="stone-grid">
        {filteredStones.map((stone) => {
          const offers = getOffers(stone.id);
          const image = stone.image_url || offers[0]?.image_url;
          const stoneName = isArabic
            ? stone.name_ar
            : stone.name_en || stone.slug;

          const categoryItem = categories.find(
            (item) => item.id === stone.category_id
          );

          return (
            <article className="stone-card" key={stone.id}>
              <div className="stone-card-image">
                {image ? (
                  <img src={image} alt={stoneName} loading="lazy" />
                ) : (
                  <div className="stone-image-placeholder">
                    <Gem size={48} />
                  </div>
                )}

                <span className="stone-category-tag">
                  {getCategoryName(categoryItem)}
                </span>
              </div>

              <div className="stone-card-content">
                <h3>{stoneName}</h3>

                <p className="stone-english">
                  {isArabic
                    ? stone.name_en || stone.slug
                    : stone.name_ar}
                </p>

                {stone.origin_country && (
                  <div className="stone-detail">
                    <MapPin size={15} />
                    {t.originLabel} {getOriginName(stone.origin_country)}
                  </div>
                )}

                {stone.finishes?.length ? (
                  <div className="stone-detail">
                    <Ruler size={15} />
                    {t.finishes} {getFinishNames(stone.finishes)}
                  </div>
                ) : null}

                {isArabic && stone.description_ar && (
                  <p className="stone-description">
                    {stone.description_ar}
                  </p>
                )}

                <div className="stone-card-footer">
                  <span>
                    {offers.length
                      ? `${offers.length} ${t.offers}`
                      : t.noOffers}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {!filteredStones.length && (
        <div className="catalog-status">{t.noResults}</div>
      )}
    </section>
  );
}
