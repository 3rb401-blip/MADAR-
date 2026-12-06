
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Gem,
  MapPin,
  Ruler,
} from "lucide-react";
import { supabase } from "../lib/supabase";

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

export default function StoneCatalog() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [stones, setStones] = useState<Stone[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [origin, setOrigin] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCatalog() {
      if (!supabase) {
        setError("يرجى إعداد اتصال قاعدة البيانات أولاً.");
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
        setError("تعذر تحميل بيانات الكتالوج.");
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
  }, []);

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

      const text = [
        stone.name_ar,
        stone.name_en ?? "",
        stone.origin_country ?? "",
        stone.slug,
      ].join(" ").toLowerCase();

      return (
        categoryMatch &&
        originMatch &&
        (!query || text.includes(query))
      );
    });
  }, [stones, search, category, origin]);

  function getOffers(stoneId: number) {
    return listings.filter(
      (listing) => listing.stone_type_id === stoneId
    );
  }

  if (loading) {
    return (
      <section className="stone-catalog" dir="rtl">
        <p className="catalog-status">جارٍ تحميل كتالوج MADAR...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="stone-catalog" dir="rtl">
        <p className="catalog-status">{error}</p>
      </section>
    );
  }

  return (
    <section className="stone-catalog" dir="rtl">
      <div className="catalog-heading">
        <span className="catalog-eyebrow">MADAR STONE CATALOG</span>
        <h2>اكتشف عالم الخامات</h2>
        <p>
          ابحث عن الرخام والجرانيت وجميع أنواع الأحجار
          ومواصفاتها وعروض الموردين.
        </p>
      </div>

      <div className="catalog-filters">
        <div className="catalog-search">
          <Search size={20} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث باسم الخامة أو بالإنجليزية..."
          />
        </div>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="تصنيف الخامة"
        >
          <option value="all">كل التصنيفات</option>
          {categories.map((item) => (
            <option key={item.id} value={String(item.id)}>
              {item.name_ar}
            </option>
          ))}
        </select>

        <select
          value={origin}
          onChange={(event) => setOrigin(event.target.value)}
          aria-label="بلد المنشأ"
        >
          <option value="all">كل المناشئ</option>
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
          {filteredStones.length} خامة
        </span>
      </div>

      <div className="stone-grid">
        {filteredStones.map((stone) => {
          const offers = getOffers(stone.id);
          const image =
            stone.image_url || offers[0]?.image_url;

          return (
            <article className="stone-card" key={stone.id}>
              <div className="stone-card-image">
                {image ? (
                  <img src={image} alt={stone.name_ar} />
                ) : (
                  <div className="stone-image-placeholder">
                    <Gem size={48} />
                  </div>
                )}
                <span className="stone-category-tag">
                  {categories.find(
                    (item) => item.id === stone.category_id
                  )?.name_ar ?? "أحجار"}
                </span>
              </div>

              <div className="stone-card-content">
                <h3>{stone.name_ar}</h3>
                <p className="stone-english">
                  {stone.name_en ?? stone.slug}
                </p>

                {stone.origin_country && (
                  <div className="stone-detail">
                    <MapPin size={15} />
                    المنشأ: {stone.origin_country}
                  </div>
                )}

                {stone.finishes?.length ? (
                  <div className="stone-detail">
                    <Ruler size={15} />
                    التشطيبات: {stone.finishes.join("، ")}
                  </div>
                ) : null}

                {stone.description_ar && (
                  <p className="stone-description">
                    {stone.description_ar}
                  </p>
                )}

                <div className="stone-card-footer">
                  <span>
                    {offers.length
                      ? `${offers.length} عرض من الموردين`
                      : "لا توجد عروض منشورة حاليًا"}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {!filteredStones.length && (
        <div className="catalog-status">
          لا توجد خامات مطابقة للبحث.
        </div>
      )}
    </section>
  );
}
