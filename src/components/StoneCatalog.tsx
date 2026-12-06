
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Gem,
  MapPin,
  Ruler,
  Layers3,
  RefreshCw,
} from "lucide-react";
import { supabase } from "../lib/supabase";

type Language = "AR" | "EN";

type StoneCatalogProps = {
  language: Language;
  initialSearch?: string;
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

type Listing = {
  id: number;
  stone_type_id: number;
  title: string;
  finish: string | null;
  dimensions: string | null;
  image_url: string | null;
  availability: string | null;
};

const translations = {
  AR: {
    eyebrow: "MADAR STONE CATALOG",
    title: "اكتشف عالم الخامات",
    description:
      "استكشف الرخام والجرانيت والكوارتز وجميع أنواع الأحجار، وتعرّف على مواصفاتها وعروض الموردين.",
    search: "ابحث باسم الخامة أو بالإنجليزية...",
    allCategories: "كل التصنيفات",
    allOrigins: "كل المناشئ",
    category: "تصنيف الخامة",
    origin: "بلد المنشأ",
    results: "خامة",
    originLabel: "المنشأ",
    finishes: "التشطيبات",
    dimensions: "المقاسات المتاحة",
    specifications: "المواصفات",
    offers: "عرض من الموردين",
    noOffers: "لا توجد عروض منشورة حاليًا",
    noResults: "لا توجد خامات مطابقة للبحث.",
    loading: "جارٍ تحميل كتالوج MADAR...",
    error: "تعذر تحميل بيانات الكتالوج. تحقق من اتصال قاعدة البيانات وحاول مرة أخرى.",
    setupError: "اتصال قاعدة البيانات غير مضبوط حاليًا.",
    retry: "إعادة المحاولة",
    clear: "مسح البحث",
    stoneFallback: "حجر طبيعي",
  },
  EN: {
    eyebrow: "MADAR STONE CATALOG",
    title: "Explore the World of Stone",
    description:
      "Explore marble, granite, quartz, and natural stones. Discover their specifications and supplier offers.",
    search: "Search by stone name or origin...",
    allCategories: "All Categories",
    allOrigins: "All Origins",
    category: "Stone Category",
    origin: "Country of Origin",
    results: "materials",
    originLabel: "Origin",
    finishes: "Finishes",
    dimensions: "Available Dimensions",
    specifications: "Specifications",
    offers: "supplier offers",
    noOffers: "No offers published yet",
    noResults: "No materials match your search.",
    loading: "Loading MADAR catalog...",
    error: "Could not load catalog data. Check your database connection and try again.",
    setupError: "The database connection is not configured.",
    retry: "Try Again",
    clear: "Clear search",
    stoneFallback: "Natural Stone",
  },
};

function getDisplayValue(value: unknown): string {
  if (value === null || value === undefined) return "";

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }

  if (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "string" ||
        typeof item === "number" ||
        typeof item === "boolean"
    )
  ) {
    return value.join("، ");
  }

  return "";
}

export default function StoneCatalog({
  language,
  initialSearch = "",
}: StoneCatalogProps) {
  const isArabic = language === "AR";
  const t = translations[language];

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

  async function loadCatalog() {
    setLoading(true);
    setError("");

    if (!supabase) {
      setError(t.setupError);
      setLoading(false);
      return;
    }

    try {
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

      if (categoryResult.error || stoneResult.error) {
        console.error(
          "MADAR catalog error:",
          categoryResult.error || stoneResult.error
        );
        setError(t.error);
        setLoading(false);
        return;
      }

      setCategories(categoryResult.data ?? []);
      setStones(stoneResult.data ?? []);

      if (listingResult.error) {
        console.error("MADAR listings error:", listingResult.error);
        setListings([]);
      } else {
        setListings(listingResult.data ?? []);
      }
    } catch (err) {
      console.error("MADAR catalog loading error:", err);
      setError(t.error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      if (!supabase) {
        if (active) {
          setError(t.setupError);
          setLoading(false);
        }
        return;
      }

      try {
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
          console.error(
            "MADAR catalog error:",
            categoryResult.error || stoneResult.error
          );
          setError(t.error);
          return;
        }

        setCategories(categoryResult.data ?? []);
        setStones(stoneResult.data ?? []);

        if (listingResult.error) {
          console.error("MADAR listings error:", listingResult.error);
          setListings([]);
        } else {
          setListings(listingResult.data ?? []);
        }
      } catch (err) {
        if (active) {
          console.error("MADAR catalog loading error:", err);
          setError(t.error);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [language]);

  const origins = useMemo(
    () =>
      Array.from(
        new Set(
          stones
            .map((stone) => stone.origin_country)
            .filter((value): value is string => Boolean(value))
        )
      ).sort((a, b) => a.localeCompare(b)),
    [stones]
  );

  const filteredStones = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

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
        stone.description_ar ?? "",
      ]
        .join(" ")
        .toLocaleLowerCase();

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

  function getCategoryName(categoryId: number) {
    const item = categories.find(
      (entry) => entry.id === categoryId
    );

    if (!item) return t.stoneFallback;

    return isArabic
      ? item.name_ar
      : item.name_en || item.name_ar;
  }

  if (loading) {
    return (
      <section
        className="stone-catalog"
        dir={isArabic ? "rtl" : "ltr"}
        lang={isArabic ? "ar" : "en"}
      >
        <div className="catalog-status">
          <span className="catalog-loading-icon">
            <RefreshCw size={22} />
          </span>
          {t.loading}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        className="stone-catalog"
        dir={isArabic ? "rtl" : "ltr"}
        lang={isArabic ? "ar" : "en"}
      >
        <div className="catalog-status catalog-error">
          <p>{error}</p>
          <button
            className="catalog-retry-button"
            type="button"
            onClick={() => void loadCatalog()}
          >
            <RefreshCw size={16} />
            {t.retry}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      className="stone-catalog"
      dir={isArabic ? "rtl" : "ltr"}
      lang={isArabic ? "ar" : "en"}
    >
      <div className="catalog-heading">
        <span className="catalog-eyebrow">{t.eyebrow}</span>
        <h2>{t.title}</h2>
        <p>{t.description}</p>
      </div>

      <div className="catalog-filters">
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
              ×
            </button>
          )}
        </div>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label={t.category}
        >
          <option value="all">{t.allCategories}</option>
          {categories.map((item) => (
            <option key={item.id} value={String(item.id)}>
              {isArabic
                ? item.name_ar
                : item.name_en || item.name_ar}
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
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="catalog-results">
        <span>
          <SlidersHorizontal size={16} />
          {filteredStones.length} {t.results}
        </span>
      </div>

      <div className="stone-grid">
        {filteredStones.map((stone) => {
          const offers = getOffers(stone.id);
          const image =
            stone.image_url || offers.find((offer) => offer.image_url)?.image_url;

          const dimensions = Array.from(
            new Set(
              offers
                .map((offer) => offer.dimensions)
                .filter((value): value is string => Boolean(value))
            )
          );

          const specifications = Object.entries(stone.specs ?? {})
            .map(([key, value]) => ({
              key,
              value: getDisplayValue(value),
            }))
            .filter((item) => item.value)
            .slice(0, 3);

          return (
            <article className="stone-card" key={stone.id}>
              <div className="stone-card-image">
                {image ? (
                  <img
                    src={image}
                    alt={isArabic ? stone.name_ar : stone.name_en || stone.name_ar}
                    loading="lazy"
                  />
                ) : (
                  <div className="stone-image-placeholder">
                    <Gem size={48} />
                  </div>
                )}

                <span className="stone-category-tag">
                  {getCategoryName(stone.category_id)}
                </span>
              </div>

              <div className="stone-card-content">
                <h3>
                  {isArabic
                    ? stone.name_ar
                    : stone.name_en || stone.name_ar}
                </h3>

                <p className="stone-english">
                  {isArabic
                    ? stone.name_en || stone.slug
                    : stone.slug}
                </p>

                {stone.origin_country && (
                  <div className="stone-detail">
                    <MapPin size={15} />
                    <span>
                      {t.originLabel}: {stone.origin_country}
                    </span>
                  </div>
                )}

                {stone.finishes && stone.finishes.length > 0 && (
                  <div className="stone-detail">
                    <Layers3 size={15} />
                    <span>
                      {t.finishes}: {stone.finishes.join("، ")}
                    </span>
                  </div>
                )}

                {dimensions.length > 0 && (
                  <div className="stone-detail">
                    <Ruler size={15} />
                    <span>
                      {t.dimensions}: {dimensions.join(" / ")}
                    </span>
                  </div>
                )}

                {specifications.length > 0 && (
                  <div className="stone-specifications">
                    <strong>{t.specifications}</strong>
                    {specifications.map((item) => (
                      <div
                        className="stone-specification"
                        key={item.key}
                      >
                        <span>{item.key}</span>
                        <span>{item.value}</span>
                      </div>
                    ))}
                  </div>
                )}

                {stone.description_ar && (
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

      {filteredStones.length === 0 && (
        <div className="catalog-status">
          {t.noResults}
        </div>
      )}
    </section>
  );
}
