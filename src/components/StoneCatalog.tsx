
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Menu,
  X,
  Gem,
  ArrowLeft,
  ArrowUpLeft,
  Building2,
  Store,
  Hammer,
  Factory,
  Globe,
  UserRound,
  Sparkles,
  Layers3,
  ShieldCheck,
  MessageCircle,
} from "lucide-react";

import StoneCatalog from "./components/StoneCatalog";
import AuthModal from "./components/AuthModal";

type Language = "AR" | "EN";
type AuthMode = "login" | "register";
type Page = "home" | "catalog";

const categories = [
  { name: "الرخام", english: "Marble", icon: "◆", count: "خامات طبيعية" },
  { name: "الجرانيت", english: "Granite", icon: "◈", count: "قوة ومتانة" },
  { name: "الكوارتز", english: "Quartz", icon: "◇", count: "تصميم عصري" },
  { name: "الكوارتزيت", english: "Quartzite", icon: "✧", count: "جمال طبيعي" },
  { name: "الترافرتين", english: "Travertine", icon: "▧", count: "طابع مميز" },
  { name: "الأونيكس", english: "Onyx", icon: "◉", count: "فخامة استثنائية" },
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
    englishTitle: "ملفات الموردين",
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
    announcement: "اكتشف عالم الأحجار الطبيعية في مكان واحد",
    heroLabel: "منصة الأحجار المتكاملة في مصر",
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
    collection: "STONE COLLECTION",
    discoverStones: "اكتشف أنواع الأحجار",
    collectionDescription:
      "مجموعة متنوعة من الخامات لتناسب مختلف المشروعات والتصميمات.",
    showAll: "عرض الكل",
    noResults: "لا توجد أنواع مطابقة للبحث.",
    showAllTypes: "عرض جميع الأنواع",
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
      "سواء كنت مشتريًا أو تاجرًا أو صاحب ورشة أو شركة، اكتشف فرص التواصل والتعاون من خلال MADAR.",
    joinButton: "انضم إلى MADAR",
    discover: "اكتشف",
    platform: "المنصة",
    contact: "تواصل معنا",
    footerDescription:
      "منصة مصرية تجمع عالم الأحجار الطبيعية والصناعية والموردين والمتخصصين في مكان واحد.",
    footerTagline: "صُنع ليربط عالم الأحجار",
    rights: "جميع الحقوق محفوظة.",
    backHome: "العودة للرئيسية",
    catalogLabel: "الكتالوج",
  },
  EN: {
    home: "Home",
    catalog: "Stone Catalog",
    suppliers: "Suppliers",
    about: "About MADAR",
    login: "Login",
    register: "Create Account",
    announcement: "Discover the world of natural stones in one place",
    heroLabel: "Egypt's integrated stone platform",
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
    collection: "STONE COLLECTION",
    discoverStones: "Discover Stone Types",
    collectionDescription:
      "A diverse collection of materials for different projects and designs.",
    showAll: "Show All",
    noResults: "No matching stone types found.",
    showAllTypes: "Show all types",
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
      "Whether you are a buyer, trader, workshop, or company, discover opportunities to connect and collaborate through MADAR.",
    joinButton: "Join MADAR",
    discover: "Discover",
    platform: "Platform",
    contact: "Contact Us",
    footerDescription:
      "An Egyptian platform connecting natural and engineered stones, suppliers, and specialists.",
    footerTagline: "Connecting the world of stones",
    rights: "All rights reserved.",
    backHome: "Back to Home",
    catalogLabel: "CATALOG",
  },
};

function getCurrentPage(): Page {
  return window.location.pathname.replace(/\/$/, "") === "/catalog"
    ? "catalog"
    : "home";
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState<Language>("AR");
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [page, setPage] = useState<Page>(getCurrentPage);

  const t = translations[language];
  const isArabic = language === "AR";

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return categories;

    return categories.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.english.toLowerCase().includes(query)
    );
  }, [search]);

  useEffect(() => {
    document.documentElement.lang = language.toLowerCase();
    document.documentElement.dir = isArabic ? "rtl" : "ltr";
  }, [language, isArabic]);

  useEffect(() => {
    const handlePopState = () => {
      setPage(getCurrentPage());
      setMenuOpen(false);
      window.scrollTo({ top: 0, behavior: "auto" });
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  function navigateTo(path: "/" | "/catalog") {
    if (window.location.pathname !== path) {
      window.history.pushState({}, "", path);
    }

    setPage(path === "/catalog" ? "catalog" : "home");
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openCatalog() {
    navigateTo("/catalog");
  }

  function scrollTo(id: string) {
    if (id === "catalog") {
      openCatalog();
      return;
    }

    if (page !== "home") {
      navigateTo("/");
    }

    setMenuOpen(false);

    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
  }

  function openAuth(mode: AuthMode) {
    setAuthMode(mode);
    setAuthOpen(true);
    setMenuOpen(false);
  }

  function toggleLanguage() {
    setLanguage((current) => (current === "AR" ? "EN" : "AR"));
  }

  function handleSearch() {
    openCatalog();
  }

  function selectCategory(categoryName: string) {
    setSearch(categoryName);
    openCatalog();
  }

  return (
    <div
      className="madar-app"
      dir={isArabic ? "rtl" : "ltr"}
      lang={language.toLowerCase()}
    >
      <div className="announcement">
        <Sparkles size={14} />
        <span>{t.announcement}</span>
      </div>

      <header className="header">
        <div className="header-inner">
          <button
            className="mobile-menu-button"
            onClick={() => setMenuOpen((current) => !current)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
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
            <span className="brand-symbol">
              <Gem size={27} strokeWidth={1.5} />
            </span>
            <span className="brand-text">
              <strong>MADAR</strong>
              <small>{isArabic ? "عالم الأحجار" : "WORLD OF STONES"}</small>
            </span>
          </a>

          <nav className={`navigation ${menuOpen ? "open" : ""}`}>
            <button onClick={() => scrollTo("home")}>{t.home}</button>
            <button onClick={openCatalog}>{t.catalog}</button>
            <button onClick={() => scrollTo("suppliers")}>
              {t.suppliers}
            </button>
            <button onClick={() => scrollTo("about")}>{t.about}</button>
          </nav>

          <div className="header-actions">
            <button
              className="language-button"
              onClick={toggleLanguage}
              aria-label="Change language"
            >
              <Globe size={16} />
              {language}
            </button>

            <button
              className="login-button"
              onClick={() => openAuth("login")}
            >
              <UserRound size={17} />
              {t.login}
            </button>

            <button
              className="register-button"
              onClick={() => openAuth("register")}
            >
              {t.register}
            </button>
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
              >
                <ArrowLeft size={17} />
                {t.backHome}
              </button>

              <span className="catalog-page-brand">
                MADAR / {t.catalogLabel}
              </span>
            </div>

            <StoneCatalog
              language={language}
              initialSearch={search}
            />
          </section>
        ) : (
          <>
            <section className="hero" id="home">
              <div className="hero-background" />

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

                <p className="hero-description">{t.heroDescription}</p>

                <div className="hero-buttons">
                  <button
                    className="primary-button"
                    onClick={openCatalog}
                  >
                    {t.exploreCatalog}
                    <ArrowLeft size={18} />
                  </button>

                  <button
                    className="secondary-button"
                    onClick={() => scrollTo("suppliers")}
                  >
                    {t.exploreSuppliers}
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
                  <small>THE WORLD OF STONES</small>
                  <strong>MADAR</strong>
                </div>
              </div>

              <div className="hero-bottom">
                <span>01 / {t.discover}</span>
                <span className="hero-line" />
                <span>{isArabic ? "عالم الأحجار" : "WORLD OF STONES"}</span>
              </div>
            </section>

            <section className="search-section">
              <div className="search-heading">
                <span>{t.startJourney}</span>
                <h2>{t.whatLookingFor}</h2>
              </div>

              <div className="search-box">
                <Search size={21} />
                <input
                  type="search"
                  placeholder={t.searchPlaceholder}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") handleSearch();
                  }}
                />

                {search && (
                  <button
                    className="clear-search"
                    onClick={() => setSearch("")}
                    aria-label={isArabic ? "مسح البحث" : "Clear search"}
                  >
                    <X size={17} />
                  </button>
                )}

                <button className="search-button" onClick={handleSearch}>
                  {t.search}
                </button>
              </div>
            </section>

            <section className="section catalog-section">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">{t.collection}</span>
                  <h2>{t.discoverStones}</h2>
                  <p>{t.collectionDescription}</p>
                </div>

                <button className="text-link" onClick={openCatalog}>
                  {t.showAll}
                  <ArrowLeft size={17} />
                </button>
              </div>

              <div className="category-grid">
                {filteredCategories.map((category) => (
                  <button
                    className="category-card"
                    key={category.english}
                    onClick={() =>
                      selectCategory(
                        isArabic ? category.name : category.english
                      )
                    }
                  >
                    <div className="category-visual">
                      <span>{category.icon}</span>
                      <small>{category.english}</small>
                    </div>

                    <div className="category-info">
                      <div>
                        <h3>
                          {isArabic ? category.name : category.english}
                        </h3>
                        <p>
                          {isArabic ? category.count : category.english}
                        </p>
                      </div>
                      <ArrowUpLeft size={20} />
                    </div>
                  </button>
                ))}
              </div>

              {filteredCategories.length === 0 && (
                <div className="empty-search">
                  {t.noResults}
                  <button onClick={() => setSearch("")}>
                    {t.showAllTypes}
                  </button>
                </div>
              )}
            </section>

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
                      <div className="supplier-card" key={supplier.name}>
                        <div className="supplier-icon">
                          <Icon size={29} />
                        </div>
                        <h3>
                          {isArabic ? supplier.name : supplier.english}
                        </h3>
                        <p>
                          {isArabic
                            ? supplier.description
                            : supplier.englishDescription}
                        </p>
                        <button
                          className="supplier-link"
                          onClick={() => scrollTo(supplier.target)}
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

            <section className="section features-section" id="about">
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
                    <div className="feature-card" key={feature.title}>
                      <div className="feature-icon">
                        <Icon size={25} />
                      </div>
                      <h3>
                        {isArabic ? feature.title : feature.englishTitle}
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

      {page === "home" && (
        <footer className="footer">
          <div className="footer-main">
            <div className="footer-brand">
              <div className="brand">
                <span className="brand-symbol">
                  <Gem size={26} />
                </span>
                <span className="brand-text">
                  <strong>MADAR</strong>
                  <small>
                    {isArabic ? "عالم الأحجار" : "WORLD OF STONES"}
                  </small>
                </span>
              </div>

              <p>{t.footerDescription}</p>
            </div>

            <div className="footer-column">
              <h4>{t.discover}</h4>
              <button onClick={openCatalog}>{t.catalog}</button>
              <button onClick={() => scrollTo("suppliers")}>
                {t.suppliers}
              </button>
            </div>

            <div className="footer-column">
              <h4>{t.platform}</h4>
              <button onClick={() => scrollTo("about")}>{t.about}</button>
              <button onClick={() => openAuth("register")}>
                {t.contact}
              </button>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} MADAR. {t.rights}
            </span>
            <span>{t.footerTagline}</span>
          </div>
        </footer>
      )}

      <AuthModal
        open={authOpen}
        initialMode={authMode}
        onClose={() => setAuthOpen(false)}
      />
    </div>
  );
}
