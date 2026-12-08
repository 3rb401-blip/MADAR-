
import { useEffect, useState } from "react";
import {
  Search,
  Menu,
  X,
  Gem,
  ArrowLeft,
  Building2,
  Store,
  Hammer,
  Factory,
  Globe,
  UserRound,
  Layers3,
  ShieldCheck,
  MessageCircle,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  PackagePlus,
} from "lucide-react";

import StoneCatalog from "./components/StoneCatalog";
import MarketHighlights from "./components/MarketHighlights";
import AuthModal from "./components/AuthModal";
import TraderDashboard from "./components/TraderDashboard";
import BusinessDirectory from "./components/BusinessDirectory";
import ServicesDirectory from "./components/ServicesDirectory";
import AdminDashboard from "./components/AdminDashboard";
import UserProfile from "./components/UserProfile";
import { supabase } from "./lib/supabase";

type Language = "AR" | "EN";
type AuthMode = "login" | "register";
type Page = "home" | "catalog" | "market" | "services" | "dashboard" | "suppliers" | "admin" | "profile";
type CatalogFamily = "all" | "egyptian-marble" | "imported-marble" | "egyptian-granite" | "imported-granite" | "quartz" | "natural-stone" | "onyx" | "quartzite" | "travertine" | "other-stones" | "engineered-surfaces";
type Theme = "dark" | "light";

const LOGO_URL =
  "https://cdn.imagetourls.com/uploads/tyImg/TLWtmWT6.png";

const MADAR_WHATSAPP_NUMBER = "201106132401";
const MADAR_WHATSAPP_URL = `https://wa.me/${MADAR_WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "مرحبًا، أتواصل مع فريق خدمة عملاء MADAR وأحتاج إلى المساعدة."
)}`;

const heroSlides = [
  {
    image:
      "https://marbex.net/images/stones/galalah-classic/galalah-classic-2.webp",
    labelAR: "من قلب المحجر",
    labelEN: "FROM THE QUARRY",
    alt: "استخراج كتل الأحجار الطبيعية من المحجر",
  },
  {
    image:
      "https://cdn.prod.website-files.com/68510df5ee8350c1dfd29079/6894180bc1e68cb10802862d_1487-Bianco-Carrara-H.jpeg",
    labelAR: "دقة التصنيع والتقطيع",
    labelEN: "PRECISION CRAFTING",
    alt: "مراحل تقطيع وتصنيع الأحجار",
  },
  {
    image:
      "https://s.alicdn.com/@sc04/kf/Afaa38e58096d4a81a3b37a57fc90464ce/Trendy-2cm-3cm-Black-Galaxy-Granite-Slabs-for-Kitchen-and-Outdoor-Spaces.jpg",
    labelAR: "جمال الألواح النهائية",
    labelEN: "THE FINISHED STONE",
    alt: "ألواح رخام طبيعية مصقولة",
  },
];

const suppliers = [
  {
    name: "موردو الأحجار",
    english: "Stone Suppliers",
    description: "اكتشف التجار وموردي الخامات",
    englishDescription: "Discover stone traders and suppliers",
    icon: Store,
    target: "catalog",
  },
  {
    name: "المصانع والشركات",
    english: "Factories & Companies",
    description: "تعرّف على المصانع والمستوردين",
    englishDescription: "Explore factories and importers",
    icon: Factory,
    target: "catalog",
  },
  {
    name: "الورش والحرفيون",
    english: "Workshops & Craftsmen",
    description: "ابحث عن خدمات التصنيع والتركيب",
    englishDescription: "Find fabrication and installation services",
    icon: Hammer,
    target: "catalog",
  },
];

const features = [
  {
    icon: Layers3,
    title: "كتالوج الأحجار",
    englishTitle: "Stone Catalog",
    description: "اكتشف أنواعًا متعددة من الأحجار ومواصفاتها وتشطيباتها.",
    englishDescription: "Explore stone types, specifications, and finishes.",
  },
  {
    icon: ShieldCheck,
    title: "ملفات الموردين",
    englishTitle: "Supplier Profiles",
    description: "تعرّف على الأنشطة التجارية والخدمات ومعلومات الموردين.",
    englishDescription: "Discover businesses, services, and supplier information.",
  },
  {
    icon: MessageCircle,
    title: "طلبات وعروض الأسعار",
    englishTitle: "Quotes & Requests",
    description: "أرسل استفساراتك وتواصل مباشرة مع الموردين.",
    englishDescription: "Send inquiries and communicate directly with suppliers.",
  },
];

const translations = {
  AR: {
    home: "الرئيسية",
    catalog: "كتالوج الأحجار",
    suppliers: "الموردون",
    about: "عن MADAR",
    login: "دخول",
    register: "إنشاء حساب",
    account: "ملفي الشخصي",
    logout: "تسجيل الخروج",
    announcement: "مرحبًا بك في إمبراطورية الأحجار",
    heroLabel: "إمبراطورية الأحجار المتكاملة في مصر",
    hero1: "اكتشف عالمًا",
    hero2: "من الأحجار",
    hero3: "بلا حدود",
    heroDescription:
      "وجهتك لاكتشاف الرخام والجرانيت والكوارتز والأحجار الطبيعية، والتواصل مع الموردين والمصانع والمتخصصين.",
    exploreCatalog: "اكتشف الكتالوج",
    exploreSuppliers: "استكشف الموردين",
    heroNote: "منصة تجمع أطراف صناعة الأحجار في مكان واحد",
    startJourney: "ابدأ رحلتك",
    whatLookingFor: "ماذا تبحث عنه؟",
    searchPlaceholder: "ابحث عن رخام، جرانيت، كوارتز...",
    search: "بحث",
    network: "OUR NETWORK",
    networkTitle: "شبكة MADAR التجارية",
    networkDescription:
      "مساحة تجمع كل المتخصصين في صناعة وتجارة الأحجار.",
    discoverMore: "اكتشف المزيد",
    why: "WHY MADAR",
    featuresTitle: "كل ما تحتاجه في منصة واحدة",
    featuresDescription:
      "أدوات تساعدك على اكتشاف الخامات والوصول إلى المتخصصين.",
    join: "JOIN MADAR",
    joinTitle: "كن جزءًا من عالم الأحجار",
    joinDescription:
      "سواء كنت مشتريًا أو تاجرًا، اكتشف فرص التواصل والتعاون من خلال MADAR.",
    joinButton: "انضم إلى MADAR",
    discover: "اكتشف",
    platform: "المنصة",
    contact: "تواصل معنا",
    footerDescription:
      "منصة مصرية تجمع عالم الأحجار الطبيعية والصناعية والموردين والمتخصصين في مكان واحد.",
    footerTagline: "إمبراطورية تجمع عالم الأحجار",
    rights: "جميع الحقوق محفوظة.",
    backHome: "العودة للرئيسية",
    catalogLabel: "الكتالوج",
    lightMode: "الوضع الفاتح",
    darkMode: "الوضع الداكن",
    previousSlide: "الصورة السابقة",
    nextSlide: "الصورة التالية",
  },

  EN: {
    home: "Home",
    catalog: "Stone Catalog",
    suppliers: "Suppliers",
    about: "About MADAR",
    login: "Login",
    register: "Create Account",
    account: "My Profile",
    logout: "Sign Out",
    announcement: "Welcome to the Empire of Stones",
    heroLabel: "Egypt's integrated stone empire",
    hero1: "Discover a world",
    hero2: "of stones",
    hero3: "without limits",
    heroDescription:
      "Your destination to explore marble, granite, quartz, and natural stones, and connect with suppliers, factories, and specialists.",
    exploreCatalog: "Explore Catalog",
    exploreSuppliers: "Explore Suppliers",
    heroNote: "One platform connecting the stone industry",
    startJourney: "START YOUR JOURNEY",
    whatLookingFor: "What are you looking for?",
    searchPlaceholder: "Search marble, granite, quartz...",
    search: "Search",
    network: "OUR NETWORK",
    networkTitle: "MADAR Business Network",
    networkDescription:
      "A space connecting professionals in the stone industry and trade.",
    discoverMore: "Discover More",
    why: "WHY MADAR",
    featuresTitle: "Everything You Need in One Platform",
    featuresDescription:
      "Tools to help you discover materials and reach specialists.",
    join: "JOIN MADAR",
    joinTitle: "Be Part of the World of Stones",
    joinDescription:
      "Whether you are a buyer or a trader, discover opportunities to connect and collaborate through MADAR.",
    joinButton: "Join MADAR",
    discover: "Discover",
    platform: "Platform",
    contact: "Contact Us",
    footerDescription:
      "An Egyptian platform connecting natural and engineered stones, suppliers, and specialists in one place.",
    footerTagline: "An Empire Connecting the World of Stones",
    rights: "All rights reserved.",
    backHome: "Back to Home",
    catalogLabel: "CATALOG",
    lightMode: "Light mode",
    darkMode: "Dark mode",
    previousSlide: "Previous image",
    nextSlide: "Next image",
  },
};

function getCurrentPage(): Page {
  const path = window.location.pathname.replace(/\/+$/, "");
  if (path === "/catalog") return "catalog";
  if (path === "/market") return "market";
  if (path === "/services") return "services";
  if (path === "/dashboard") return "dashboard";
  if (path === "/suppliers") return "suppliers";
  if (path === "/admin") return "admin";
  if (path === "/profile" || path.startsWith("/profile/")) return "profile";
  return "home";
}

function getProfileTargetId(): string | null {
  const path = window.location.pathname.replace(/\/+$/, "");
  return path.startsWith("/profile/") ? decodeURIComponent(path.slice(9)) : null;
}

function getInitialTheme(): Theme {
  try {
    const saved = localStorage.getItem("madar-theme");
    return saved === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

/* MADAR BRAND — COMPLETE LOGO LOCKUP */
function BrandLogo({ language }: { language: Language }) {
  const isArabic = language === "AR";

  return (
    <span
      className={`brand-lockup ${isArabic ? "brand-ar" : "brand-en"}`}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <img
        className="brand-logo"
        src={LOGO_URL}
        alt="MADAR - Empire of Stones"
      />

      <span className="brand-copy">
        <strong>MADAR</strong>
        <span className="brand-arabic-name">
          إمبراطورية الأحجار
        </span>
        <small>EMPIRE OF STONES</small>
      </span>
    </span>
  );
}

function CatalogCollections({ isArabic, onSelect }: { isArabic: boolean; onSelect: (family: CatalogFamily) => void }) {
  const collections: { id: CatalogFamily; title: string; note: string; image: string }[] = [
    { id: "egyptian-marble", title: isArabic ? "رخام مصري" : "Egyptian Marble", note: isArabic ? "الجلالة، الصني، السيلفيا والتريستا" : "Galala, Sunny, Silvia and Triesta", image: "https://marbex.net/images/stones/galalah-classic/galalah-classic-2.webp" },
    { id: "imported-marble", title: isArabic ? "رخام مستورد" : "Imported Marble", note: isArabic ? "كرارة، كالاكاتا وأصناف عالمية" : "Carrara, Calacatta and global selections", image: "https://cdn.prod.website-files.com/68510df5ee8350c1dfd29079/6894180bc1e68cb10802862d_1487-Bianco-Carrara-H.jpeg" },
    { id: "egyptian-granite", title: isArabic ? "جرانيت مصري" : "Egyptian Granite", note: isArabic ? "أسوان، حلايب، جاندولا وروزا النصر" : "Aswan, Halayeb, Gandola and Rosa El Nasr", image: "https://marbex.net/images/stones/red-aswan/red-aswan.webp" },
    { id: "imported-granite", title: isArabic ? "جرانيت مستورد" : "Imported Granite", note: isArabic ? "بلاك جالاكسي، بلو بيرل وبالتك براون" : "Black Galaxy, Blue Pearl and Baltic Brown", image: "https://s.alicdn.com/@sc04/kf/Afaa38e58096d4a81a3b37a57fc90464ce/Trendy-2cm-3cm-Black-Galaxy-Granite-Slabs-for-Kitchen-and-Outdoor-Spaces.jpg" },
    { id: "quartz", title: isArabic ? "الكوارتز الصناعي" : "Engineered Quartz", note: isArabic ? "ألواح وألوان سادة وعروق رخامية" : "Engineered slabs, solid colours and marble-look patterns", image: "https://image.made-in-china.com/2f0j00LgZbvHJyEkzE/High-Quality-Quartz-Stone-for-Countertop-Factory-Price-Bench-Top.jpg" },
    { id: "natural-stone", title: isArabic ? "الأحجار الطبيعية" : "Natural Stone", note: isArabic ? "حجر جيري ورملي وهاشمي" : "Limestone, sandstone and Hashemi", image: "https://www.naturstein-risse.de/images/material-images/3129/_2ZU1AFG8J_64A0K30J4.JPG" },
    { id: "onyx", title: isArabic ? "الأونيكس" : "Onyx", note: isArabic ? "ألواح شفافة وزخرفية" : "Decorative and translucent slabs", image: "https://www.stoneadd.com/photo/upload/2022/54202241194229.jpg" },
    { id: "quartzite", title: isArabic ? "الكوارتزيت الطبيعي" : "Natural Quartzite", note: isArabic ? "أحجار طبيعية صلبة بعروق مميزة" : "Hard natural stone with distinctive veining", image: "https://www.toneofstone.cz/media/thumbs/gallery/thumb_440x440_cr__16831233485843.jpg?v=1683123349" },
    { id: "travertine", title: isArabic ? "الترافرتين" : "Travertine", note: isArabic ? "درجات بيج وكريمي وتشطيبات متعددة" : "Beige and cream tones in multiple finishes", image: "https://cdn.prod.website-files.com/68510df5ee8350c1dfd29079/6916adc63f0d1939579a5910_691177f45749ac6091b2bff3_EB103-TRAVERTINE-CLASIC.jpeg" },
    { id: "other-stones", title: isArabic ? "أحجار أخرى" : "Other Stones", note: isArabic ? "بازلت وأردواز وأحجار متخصصة" : "Basalt, slate and specialty stones", image: "https://expotrust-trade.com/images/products/basalt-stone/Basalt_Stone_2.webp" },
    { id: "engineered-surfaces", title: isArabic ? "الأسطح الصناعية" : "Engineered Surfaces", note: isArabic ? "بورسلين وحجر متكلس وسطح صلب" : "Porcelain, sintered stone and solid surface", image: "https://optimumsurfaces.com/kubacmee/2023/12/optimum_fior-di-bosco_polished-1-1024x668.jpg" },
  ];
  return <section className="catalog-collections-section" aria-labelledby="catalog-collections-title">
    <div className="catalog-collections-heading"><span className="eyebrow">MADAR / STONE COLLECTIONS</span>
      <h2 id="catalog-collections-title">{isArabic ? "كل عائلات الأحجار... وكل صنف بصورته" : "Every stone family, every variety with its own image."}</h2>
      <p>{isArabic ? "اختار عائلة الحجر، ثم افتح كل صنف لمشاهدة صورته وألوانه ومقاساته وتشطيباته وتخاناته." : "Choose a stone family, then explore each variety, image, colours, formats, finishes and thicknesses."}</p></div>
    <div className="catalog-collections-grid">{collections.map((item) => <button className="catalog-collection-card" key={item.id} type="button" onClick={() => onSelect(item.id)}>
      <img src={item.image} alt={item.title} loading="lazy" /><span className="catalog-collection-shade" />
      <span className="catalog-collection-copy"><strong>{item.title}</strong><small>{item.note}</small><em>{isArabic ? "شاهد الخامات والصور" : "Browse stones and images"} <ArrowLeft size={15} /></em></span></button>)}</div>
  </section>;
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem("madar-language") === "EN" ? "EN" : "AR";
    } catch {
      return "AR";
    }
  });
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [page, setPage] = useState<Page>(getCurrentPage);
  const [activeSlide, setActiveSlide] = useState(0);
  const [catalogFamily, setCatalogFamily] = useState<CatalogFamily>("all");
  const [profileTargetId, setProfileTargetId] = useState<string | null>(getProfileTargetId);

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isTrader, setIsTrader] = useState(false);
  const [dashboardInitialTab, setDashboardInitialTab] = useState<"profile" | "listings">("profile");
  const [dashboardMountKey, setDashboardMountKey] = useState(0);

  const t = translations[language];
  const isArabic = language === "AR";

  // Restore Supabase session safely and prevent stale session updates.
  useEffect(() => {
    if (!supabase) {
      setUserEmail(null);
      setUserId(null);
      setAuthReady(true);
      return;
    }

    let mounted = true;
    let authEventReceived = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventReceived = true;

      if (!mounted) return;

      setUserEmail(session?.user?.email ?? null);
      setUserId(session?.user?.id ?? null);
      setAuthReady(true);
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted || authEventReceived) return;

        if (error) {
          console.error("Session restore error:", error.message);
        }

        setUserEmail(data.session?.user?.email ?? null);
        setUserId(data.session?.user?.id ?? null);
        setAuthReady(true);
      })
      .catch((error) => {
        if (!mounted || authEventReceived) return;

        console.error("Session initialization failed:", error);
        setUserEmail(null);
        setUserId(null);
        setAuthReady(true);
      });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !userId) {
      setIsAdmin(false);
      setIsTrader(false);
      return;
    }
    let active = true;
    Promise.all([
      supabase.rpc("hf_is_admin"),
      supabase.from("hf_account_roles").select("account_type").eq("user_id", userId),
    ]).then(([adminResult, rolesResult]) => {
      if (!active) return;
      setIsAdmin(!adminResult.error && adminResult.data === true);
      setIsTrader(!rolesResult.error && (rolesResult.data ?? []).some((row) => row.account_type === "trader"));
    }).catch((error) => {
      console.error("MADAR account capabilities", error);
      if (active) { setIsAdmin(false); setIsTrader(false); }
    });
    return () => { active = false; };
  }, [userId]);

  async function handleSignOut() {
    if (!supabase) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Sign out error:", error.message);

      window.alert(
        isArabic
          ? "تعذر تسجيل الخروج. حاول مرة أخرى."
          : "Unable to sign out. Please try again."
      );

      return;
    }

    setUserEmail(null);
    setUserId(null);
    setAuthOpen(false);
    navigateTo("/");
  }



  /* Automatic hero slideshow */
  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) return;

    const interval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 6500);

    return () => window.clearInterval(interval);
  }, []);

  function showPreviousSlide() {
    setActiveSlide(
      (current) => (current - 1 + heroSlides.length) % heroSlides.length
    );
  }

  function showNextSlide() {
    setActiveSlide(
      (current) => (current + 1) % heroSlides.length
    );
  }

  useEffect(() => {
    document.documentElement.lang = language.toLowerCase();
    document.documentElement.dir = isArabic ? "rtl" : "ltr";

    try {
      localStorage.setItem("madar-language", language);
    } catch {
      // Storage may be unavailable; keep the current in-memory language.
    }
  }, [language, isArabic]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;

    try {
      localStorage.setItem("madar-theme", theme);
    } catch {
      // Storage may be unavailable.
    }
  }, [theme]);

  useEffect(() => {
    const handlePopState = () => {
      setPage(getCurrentPage());
      setProfileTargetId(getProfileTargetId());
      setMenuOpen(false);
      window.scrollTo({ top: 0, behavior: "auto" });
    };

    window.addEventListener("popstate", handlePopState);

    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function navigateTo(path: string) {
    if (window.location.pathname !== path) window.history.pushState({}, "", path);
    setPage(path === "/catalog" ? "catalog" : path === "/market" ? "market" : path === "/services" ? "services" : path === "/dashboard" ? "dashboard" : path === "/suppliers" ? "suppliers" : path === "/admin" ? "admin" : path === "/profile" || path.startsWith("/profile/") ? "profile" : "home");
    setProfileTargetId(path.startsWith("/profile/") ? decodeURIComponent(path.slice(9)) : null);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openMyProfile() {
    if (!userId) { openAuth("login"); return; }
    navigateTo("/profile/" + userId);
  }

  function openTraderListings() {
    setDashboardInitialTab("listings");
    setDashboardMountKey((current) => current + 1);
    navigateTo("/dashboard");
  }

  function openCatalog(family: CatalogFamily = "all") {
    setCatalogFamily(family);
    navigateTo("/catalog");
  }

  function openMarket() {
    navigateTo("/market");
  }

  function openServices() {
    navigateTo("/services");
  }

  function scrollTo(id: string) {
    if (id === "catalog") {
      openCatalog();
      return;
    }

    if (page !== "home") navigateTo("/");

    setMenuOpen(false);

    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 80);
  }

  function openAuth(mode: AuthMode) {
    setAuthMode(mode);
    setAuthOpen(true);
    setMenuOpen(false);
  }

  function handleSearch() {
    openCatalog();
  }



  return (
    <div
      className="madar-app"
      dir={isArabic ? "rtl" : "ltr"}
      lang={language.toLowerCase()}
      data-theme={theme}
    >
      <div className="announcement">
        <span>{t.announcement}</span>
      </div>

      <header className="header">
        <div className="header-inner">
          <button
            className="mobile-menu-button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            type="button"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

          <a
            className="brand"
            href="/"
            aria-label="MADAR Home"
            onClick={(event) => {
              event.preventDefault();
              navigateTo("/");
            }}
          >
            <BrandLogo language={language} />
          </a>

          <nav className={`navigation ${menuOpen ? "open" : ""}`}>
            <button onClick={() => scrollTo("home")} type="button">
              {t.home}
            </button>

            <button onClick={() => openCatalog()} type="button">
              {t.catalog}
            </button>

            <button onClick={openMarket} type="button">
              {isArabic ? "سوق العروض" : "Marketplace"}
            </button>

            <button onClick={() => navigateTo("/suppliers")} type="button">
              {t.suppliers}
            </button>

            <button onClick={openServices} type="button">
              {isArabic ? "الخدمات والصناعة" : "Services & Industry"}
            </button>

            <button onClick={() => scrollTo("about")} type="button">
              {t.about}
            </button>


          </nav>

          <form
            className="header-search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              handleSearch();
            }}
          >
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button
                className="header-search-clear"
                onClick={() => setSearch("")}
                aria-label={isArabic ? "مسح البحث" : "Clear search"}
                type="button"
              >
                <X size={15} />
              </button>
            )}
            <button className="header-search-submit" type="submit" aria-label={t.search}>
              <Search size={17} />
            </button>
          </form>

          <div className="header-actions">
            <button
              className="theme-button"
              onClick={() =>
                setTheme((v) => (v === "dark" ? "light" : "dark"))
              }
              aria-label={theme === "dark" ? t.lightMode : t.darkMode}
              title={theme === "dark" ? t.lightMode : t.darkMode}
              type="button"
            >
              {theme === "dark" ? (
                <Sun size={17} />
              ) : (
                <Moon size={17} />
              )}

              <span>
                {theme === "dark"
                  ? isArabic
                    ? "فاتح"
                    : "Light"
                  : isArabic
                    ? "داكن"
                    : "Dark"}
              </span>
            </button>

            {isAdmin && <button className="login-button" onClick={() => navigateTo("/admin")} type="button"><ShieldCheck size={17}/>{isArabic ? "الإدارة" : "Admin"}</button>}
            {isTrader && <button className="dashboard-quick-button" onClick={openTraderListings} type="button" title={isArabic ? "إضافة خامة" : "Add a stone listing"} aria-label={isArabic ? "إضافة خامة" : "Add a stone listing"}><PackagePlus size={17}/><span>{isArabic ? "إضافة خامة" : "Add Listing"}</span></button>}

            <button
              className="language-button"
              onClick={() =>
                setLanguage((v) => (v === "AR" ? "EN" : "AR"))
              }
              aria-label="Change language"
              type="button"
            >
              <Globe size={16} />
              {language}
            </button>

            <button
              className="profile-icon-button"
              title={t.account}
              aria-label={t.account}
              onClick={openMyProfile}
              type="button"
            >
              <UserRound size={19} />
            </button>

            {authReady && userEmail ? (
              <button
                className="register-button"
                onClick={handleSignOut}
                type="button"
              >
                {t.logout}
              </button>
            ) : (
              <>
                <button
                  className="login-button"
                  onClick={() => openAuth("login")}
                  type="button"
                  disabled={!authReady}
                >
                  <UserRound size={17} />
                  {t.login}
                </button>

                <button
                  className="register-button"
                  onClick={() => openAuth("register")}
                  type="button"
                  disabled={!authReady}
                >
                  {t.register}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {page === "catalog" ? (
          <section className="catalog-page">
            <div className="catalog-page-top">
              <button
                className="catalog-back-button"
                onClick={() => navigateTo("/")}
                type="button"
              >
                <ArrowLeft size={17} />
                {t.backHome}
              </button>

              <span className="catalog-page-brand">
                MADAR / {t.catalogLabel}
              </span>
            </div>

            <CatalogCollections isArabic={isArabic} onSelect={openCatalog} />

            <StoneCatalog
              language={language}
              initialSearch={search}
              initialFamily={catalogFamily}
            />
          </section>
        ) : page === "profile" ? (
          <section className="catalog-page">
            <div className="catalog-page-top">
              <button className="catalog-back-button" onClick={() => navigateTo("/")} type="button">
                <ArrowLeft size={17} /> {t.backHome}
              </button>
              <span className="catalog-page-brand">MADAR / {isArabic ? "الملف الشخصي" : "PUBLIC PROFILE"}</span>
            </div>
            {userId || profileTargetId ? (
              <UserProfile language={language} profileId={profileTargetId || userId} viewerId={userId} onDashboard={() => navigateTo("/dashboard")} />
            ) : (
              <div className="catalog-status" role="status">
                <UserRound size={34} />
                <h2>{isArabic ? "حسابك على MADAR" : "Your MADAR account"}</h2>
                <p>{isArabic ? "سجّل الدخول لعرض ملفك الشخصي وإدارة بياناتك." : "Sign in to view your profile and manage your details."}</p>
                <button className="primary-button" onClick={() => openAuth("login")} type="button">
                  {isArabic ? "تسجيل الدخول" : "Sign in"}
                </button>
                <button className="secondary-button" onClick={() => openAuth("register")} type="button">
                  {isArabic ? "إنشاء حساب جديد" : "Create an account"}
                </button>
              </div>
            )}
          </section>
        ) : page === "market" ? (
          <section className="catalog-page">
            <div className="catalog-page-top">
              <button className="catalog-back-button" onClick={() => navigateTo("/")} type="button">
                <ArrowLeft size={17} /> {t.backHome}
              </button>
              <span className="catalog-page-brand">MADAR / {isArabic ? "سوق العروض" : "MARKETPLACE"}</span>
            </div>
            <StoneCatalog language={language} mode="buy" />
          </section>
        ) : page === "services" ? (
          <section className="catalog-page">
            <div className="catalog-page-top">
              <button className="catalog-back-button" onClick={() => navigateTo("/")} type="button">
                <ArrowLeft size={17} /> {t.backHome}
              </button>
              <span className="catalog-page-brand">MADAR / {isArabic ? "الخدمات والصناعة" : "SERVICES & INDUSTRY"}</span>
            </div>
            <ServicesDirectory language={language} onSignIn={() => openAuth("login")} />
          </section>
        ) : page === "suppliers" ? (
          <section className="catalog-page">
            <div className="catalog-page-top">
              <button className="catalog-back-button" onClick={() => navigateTo("/")} type="button">
                <ArrowLeft size={17} /> {t.backHome}
              </button>
              <span className="catalog-page-brand">MADAR / {isArabic ? "دليل القطاع" : "INDUSTRY DIRECTORY"}</span>
            </div>
            <BusinessDirectory language={language} onSignIn={() => openAuth("login")} />
          </section>
        ) : page === "admin" ? (
          <section className="catalog-page">
            <div className="catalog-page-top">
              <button className="catalog-back-button" onClick={() => navigateTo("/")} type="button"><ArrowLeft size={17}/>{t.backHome}</button>
              <span className="catalog-page-brand">MADAR / ADMIN</span>
            </div>
            <AdminDashboard language={language} />
          </section>
        ) : page === "dashboard" ? (
          <section className="catalog-page">
            <div className="catalog-page-top">
              <button className="catalog-back-button" onClick={() => navigateTo("/")} type="button">
                <ArrowLeft size={17} /> {t.backHome}
              </button>
              <span className="catalog-page-brand">MADAR / {isArabic ? "لوحة التاجر" : "TRADER WORKSPACE"}</span>
            </div>
            <TraderDashboard key={dashboardMountKey} language={language} initialTab={dashboardInitialTab} onOpenProfile={() => userId ? navigateTo("/profile/" + userId) : openAuth("login")} />
          </section>
        ) : (
          <>
            <section className="hero" id="home">
              <div className="hero-background" aria-hidden="true">
                {heroSlides.map((slide, index) => (
                  <div
                    key={slide.image}
                    className={`hero-slide ${
                      index === activeSlide ? "active" : ""
                    }`}
                    style={{
                      backgroundImage: `url("${slide.image}")`,
                    }}
                    aria-hidden="true"
                  />
                ))}
              </div>

              <div className="hero-content">
                <div className="hero-label">
                  <span className="gold-dot" />
                  {t.heroLabel}
                </div>

                <h1>
                  {t.hero1}
                  <br />
                  <span>{t.hero2}</span>
                  <br />
                  {t.hero3}
                </h1>

                <p className="hero-description">
                  {t.heroDescription}
                </p>

                <div className="hero-buttons">
                  <button
                    className="primary-button"
                    onClick={() => openCatalog()}
                    type="button"
                  >
                    {t.exploreCatalog}
                    <ArrowLeft size={18} />
                  </button>

                  <button
                    className="secondary-button"
                    onClick={() => navigateTo("/suppliers")}
                    type="button"
                  >
                    {t.exploreSuppliers}
                  </button>

                  <button
                    className="secondary-button"
                    onClick={openMarket}
                    type="button"
                  >
                    {isArabic ? "تصفح عروض الشراء" : "Browse purchase offers"}
                  </button>
                </div>

                <div className="hero-note">
                  <ShieldCheck size={17} />
                  {t.heroNote}
                </div>
              </div>

              <div className="hero-decoration">
                <div className="stone-orbit orbit-one" />
                <div className="stone-orbit orbit-two" />

                <div className="stone-shape">
                  <Gem size={105} strokeWidth={0.7} />
                  <span>M</span>
                </div>

                <div className="decoration-caption">
                  <small>EMPIRE OF STONES</small>
                  <strong>MADAR</strong>
                </div>
              </div>

              <div className="hero-bottom">
                <span>
                  {String(activeSlide + 1).padStart(2, "0")} / 03
                </span>

                <span className="hero-line" />

                <span>
                  {isArabic
                    ? heroSlides[activeSlide].labelAR
                    : heroSlides[activeSlide].labelEN}
                </span>
              </div>

              <div className="hero-controls" dir="ltr">
                <button
                  className="hero-arrow"
                  onClick={showPreviousSlide}
                  type="button"
                  aria-label={t.previousSlide}
                  title={t.previousSlide}
                >
                  <ChevronLeft size={20} />
                </button>

                <div className="hero-indicators">
                  {heroSlides.map((slide, index) => (
                    <button
                      key={slide.image}
                      className={`hero-indicator ${
                        index === activeSlide ? "active" : ""
                      }`}
                      onClick={() => setActiveSlide(index)}
                      type="button"
                      aria-label={`${index + 1} / 3`}
                      aria-current={index === activeSlide ? "true" : undefined}
                    />
                  ))}
                </div>

                <button
                  className="hero-arrow"
                  onClick={showNextSlide}
                  type="button"
                  aria-label={t.nextSlide}
                  title={t.nextSlide}
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </section>

            <section className="madar-promo-section" aria-labelledby="madar-promo-title">
              <div className="madar-promo-copy">
                <span className="madar-promo-kicker">MADAR / EMPIRE OF STONES</span>
                <h2 id="madar-promo-title">
                  {isArabic ? "كل عالم الأحجار... في مكان واحد" : "The world of stone. All in one place."}
                </h2>
                <p>
                  {isArabic
                    ? "اكتشف الخامات، قارن عروض الشراء، ووصل إلى المصانع ومقدمي الخدمات المتخصصين — من خلال منصة واحدة صُممت لصناعة الأحجار."
                    : "Discover materials, explore purchase offers, and connect with factories and specialist service providers — all through one platform built for the stone industry."}
                </p>
                <div className="madar-promo-actions">
                  <button className="primary-button" onClick={() => openCatalog()} type="button">
                    {isArabic ? "ابدأ اكتشاف الخامات" : "Explore materials"}
                    <ArrowLeft size={18} />
                  </button>
                  <button className="secondary-button" onClick={openMarket} type="button">
                    {isArabic ? "شاهد عروض الشراء" : "Browse offers"}
                  </button>
                  <button className="madar-promo-text-button" onClick={openServices} type="button">
                    {isArabic ? "دليل الخدمات والصناعة" : "Services directory"}
                    <ArrowLeft size={16} />
                  </button>
                </div>
              </div>
              <div className="madar-promo-visual" aria-hidden="true">
                <span className="madar-promo-orbit madar-promo-orbit-one" />
                <span className="madar-promo-orbit madar-promo-orbit-two" />
                <span className="madar-promo-monogram">M</span>
                <span className="madar-promo-caption">STONE · TRADE · INDUSTRY</span>
              </div>
            </section>

            <MarketHighlights
              language={language}
              isTrader={isTrader}
              onBrowse={openMarket}
              onRegister={() => openAuth("register")}
              onTraderListings={openTraderListings}
              onProfile={(id) => navigateTo("/profile/" + id)}
            />

            <section className="suppliers-section" id="suppliers">
              <div className="section">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">{t.network}</span>
                    <h2>{t.networkTitle}</h2>
                    <p>{t.networkDescription}</p>
                  </div>
                </div>

                <div className="supplier-grid">
                  {suppliers.map((supplier) => {
                    const Icon = supplier.icon;

                    return (
                      <div
                        className="supplier-card"
                        key={supplier.name}
                      >
                        <div className="supplier-icon">
                          <Icon size={29} />
                        </div>

                        <h3>
                          {isArabic
                            ? supplier.name
                            : supplier.english}
                        </h3>

                        <p>
                          {isArabic
                            ? supplier.description
                            : supplier.englishDescription}
                        </p>

                        <button
                          className="supplier-link"
                          onClick={() => navigateTo("/suppliers")}
                          type="button"
                        >
                          {t.discoverMore}
                          <ArrowLeft size={16} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="section services-entry-section">
              <div className="section-heading centered-heading">
                <div>
                  <span className="eyebrow">MADAR / {isArabic ? "الخدمات والصناعة" : "SERVICES & INDUSTRY"}</span>
                  <h2>{isArabic ? "كل خدمات صناعة الأحجار في مكان واحد" : "Every stone-industry service in one place"}</h2>
                  <p>{isArabic ? "اكتشف مصانع القص والجلي والورش والتركيب والنقل ومقدمي الخدمات المتخصصين." : "Find cutting and polishing factories, workshops, installation, transport, and specialist providers."}</p>
                  <button className="primary-button" onClick={openServices} type="button">
                    {isArabic ? "استكشف دليل الخدمات" : "Explore service directory"}
                    <ArrowLeft size={18} />
                  </button>
                </div>
              </div>
            </section>

            <section
              className="section features-section"
              id="about"
            >
              <div className="section-heading centered-heading">
                <div>
                  <span className="eyebrow">{t.why}</span>
                  <h2>{t.featuresTitle}</h2>
                  <p>{t.featuresDescription}</p>
                </div>
              </div>

              <div className="features-grid">
                {features.map((feature) => {
                  const Icon = feature.icon;

                  return (
                    <div
                      className="feature-card"
                      key={feature.title}
                    >
                      <div className="feature-icon">
                        <Icon size={25} />
                      </div>

                      <h3>
                        {isArabic
                          ? feature.title
                          : feature.englishTitle}
                      </h3>

                      <p>
                        {isArabic
                          ? feature.description
                          : feature.englishDescription}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="join-section">
              <div className="join-content">
                <span className="eyebrow">{t.join}</span>
                <h2>{t.joinTitle}</h2>
                <p>{t.joinDescription}</p>

                <button
                  className="primary-button"
                  onClick={() => openAuth("register")}
                  type="button"
                >
                  {t.joinButton}
                  <ArrowLeft size={18} />
                </button>
              </div>

              <div className="join-decoration">
                <Building2 size={110} strokeWidth={0.7} />
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        <div className="footer-main">
          <div className="footer-brand">
            <a
              className="brand"
              href="/"
              aria-label="MADAR Home"
              onClick={(event) => {
                event.preventDefault();
                navigateTo("/");
              }}
            >
              <BrandLogo language={language} />
            </a>

            <p>{t.footerDescription}</p>
          </div>

          <div className="footer-column">
            <h4>{t.discover}</h4>

            <button onClick={() => openCatalog()} type="button">
              {t.catalog}
            </button>

            <button
              onClick={() => navigateTo("/suppliers")}
              type="button"
            >
              {t.suppliers}
            </button>
          </div>

          <div className="footer-column">
            <h4>{t.platform}</h4>

            <button
              onClick={() => scrollTo("about")}
              type="button"
            >
              {t.about}
            </button>
          </div>

          <div className="footer-column">
            <h4>{t.contact}</h4>

            <a
              href={MADAR_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-whatsapp-link"
            >
              <MessageCircle size={17} />
              <span>WhatsApp</span>
            </a>

            <a
              href={MADAR_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-phone-link"
              dir="ltr"
            >
              +20 11 06132401
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} MADAR. {t.rights}
          </span>

          <span>{t.footerTagline}</span>
        </div>
      </footer>

      <a
        href={MADAR_WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="madar-whatsapp-float"
        aria-label={
          isArabic
            ? "تواصل مع خدمة عملاء MADAR عبر واتساب"
            : "Contact MADAR customer service on WhatsApp"
        }
        title={
          isArabic
            ? "خدمة عملاء MADAR عبر واتساب"
            : "MADAR WhatsApp Customer Service"
        }
        style={{
          position: "fixed",
          right: isArabic ? "auto" : "22px",
          left: isArabic ? "22px" : "auto",
          bottom: "22px",
          zIndex: 9999,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "9px",
          minHeight: "54px",
          padding: "0 19px",
          borderRadius: "999px",
          background: "#168653",
          color: "#ffffff",
          textDecoration: "none",
          fontWeight: 700,
          fontSize: "14px",
          boxShadow: "0 8px 26px rgba(0,0,0,.28)",
          border: "1px solid rgba(255,255,255,.2)",
        }}
      >
        <MessageCircle size={22} />
        <span>{isArabic ? "تواصل معنا" : "Contact Us"}</span>
      </a>

      <AuthModal
        open={authOpen}
        initialMode={authMode}
        language={language}
        onClose={() => setAuthOpen(false)}
      />
    </div>
  );
}
