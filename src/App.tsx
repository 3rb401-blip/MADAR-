
import { useMemo, useState } from "react";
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
    description: "اكتشف التجار وموردي الخامات",
    icon: Store,
  },
  {
    name: "المصانع والشركات",
    description: "تعرّف على المصانع والمستوردين",
    icon: Factory,
  },
  {
    name: "الورش والحرفيون",
    description: "ابحث عن خدمات التصنيع والتركيب",
    icon: Hammer,
  },
];

const features = [
  {
    icon: Layers3,
    title: "كتالوج الأحجار",
    description: "اكتشف أنواعًا متعددة من الأحجار ومواصفاتها وتشطيباتها.",
  },
  {
    icon: ShieldCheck,
    title: "ملفات الموردين",
    description: "تعرّف على الأنشطة التجارية والخدمات ومعلومات الموردين.",
  },
  {
    icon: MessageCircle,
    title: "طلبات وعروض الأسعار",
    description: "أرسل استفساراتك وتواصل مباشرة مع الموردين.",
  },
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("AR");

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return categories;

    return categories.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.english.toLowerCase().includes(query)
    );
  }, [search]);

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
    });
    setMenuOpen(false);
  }

  return (
    <div className="madar-app" dir="rtl">
      <div className="announcement">
        <Sparkles size={14} />
        <span>اكتشف عالم الأحجار الطبيعية في مكان واحد</span>
      </div>

      <header className="header">
        <div className="header-inner">
          <button
            className="mobile-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="فتح القائمة"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

          <a className="brand" href="#" aria-label="MADAR Home">
            <span className="brand-symbol">
              <Gem size={27} strokeWidth={1.5} />
            </span>
            <span className="brand-text">
              <strong>MADAR</strong>
              <small>عالم الأحجار</small>
            </span>
          </a>

          <nav className={`navigation ${menuOpen ? "open" : ""}`}>
            <button onClick={() => scrollTo("home")}>الرئيسية</button>
            <button onClick={() => scrollTo("catalog")}>
              كتالوج الأحجار
            </button>
            <button onClick={() => scrollTo("suppliers")}>
              الموردون
            </button>
            <button onClick={() => scrollTo("about")}>عن MADAR</button>
          </nav>

          <div className="header-actions">
            <button
              className="language-button"
              onClick={() =>
                setLanguage(language === "AR" ? "EN" : "AR")
              }
            >
              <Globe size={16} />
              {language}
            </button>

            <button className="login-button">
              <UserRound size={17} />
              دخول
            </button>

            <button className="register-button">
              إنشاء حساب
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-background" />

          <div className="hero-content">
            <div className="hero-label">
              <span className="gold-dot" />
              منصة الأحجار المتكاملة في مصر
            </div>

            <h1>
              اكتشف عالمًا
              <br />
              <span>من الأحجار</span>
              <br />
              بلا حدود
            </h1>

            <p className="hero-description">
              وجهتك لاكتشاف الرخام والجرانيت والكوارتز
              والأحجار الطبيعية، والتواصل مع الموردين
              والمصانع والمتخصصين.
            </p>

            <div className="hero-buttons">
              <button
                className="primary-button"
                onClick={() => scrollTo("catalog")}
              >
                اكتشف الكتالوج
                <ArrowLeft size={18} />
              </button>

              <button
                className="secondary-button"
                onClick={() => scrollTo("suppliers")}
              >
                استكشف الموردين
              </button>
            </div>

            <div className="hero-note">
              <ShieldCheck size={17} />
              منصة تجمع أطراف صناعة الأحجار في مكان واحد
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
            <span>01 / اكتشف</span>
            <span className="hero-line" />
            <span>عالم الأحجار</span>
          </div>
        </section>

        <section className="search-section">
          <div className="search-heading">
            <span>ابدأ رحلتك</span>
            <h2>ماذا تبحث عنه؟</h2>
          </div>

          <div className="search-box">
            <Search size={21} />
            <input
              type="search"
              placeholder="ابحث عن رخام، جرانيت، كوارتز..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {search && (
              <button
                className="clear-search"
                onClick={() => setSearch("")}
                aria-label="مسح البحث"
              >
                <X size={17} />
              </button>
            )}

            <button
              className="search-button"
              onClick={() => scrollTo("catalog")}
            >
              بحث
            </button>
          </div>
        </section>

        <section className="section catalog-section" id="catalog">
          <div className="section-heading">
            <div>
              <span className="eyebrow">STONE COLLECTION</span>
              <h2>اكتشف أنواع الأحجار</h2>
              <p>
                مجموعة متنوعة من الخامات لتناسب مختلف المشروعات والتصميمات.
              </p>
            </div>

            <button className="text-link" onClick={() => setSearch("")}>
              عرض الكل
              <ArrowLeft size={17} />
            </button>
          </div>

          <div className="category-grid">
            {filteredCategories.map((category) => (
              <button
                className="category-card"
                key={category.english}
                onClick={() => setSearch(category.name)}
              >
                <div className="category-visual">
                  <span>{category.icon}</span>
                  <small>{category.english}</small>
                </div>

                <div className="category-info">
                  <div>
                    <h3>{category.name}</h3>
                    <p>{category.count}</p>
                  </div>
                  <ArrowUpLeft size={20} />
                </div>
              </button>
            ))}
          </div>

          {filteredCategories.length === 0 && (
            <div className="empty-search">
              لا توجد أنواع مطابقة للبحث.
              <button onClick={() => setSearch("")}>
                عرض جميع الأنواع
              </button>
            </div>
          )}

          <StoneCatalog />
        </section>

        <section className="suppliers-section" id="suppliers">
          <div className="section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">OUR NETWORK</span>
                <h2>شبكة MADAR التجارية</h2>
                <p>
                  مساحة تجمع كل المتخصصين في صناعة وتجارة الأحجار.
                </p>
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
                    <h3>{supplier.name}</h3>
                    <p>{supplier.description}</p>
                    <button className="supplier-link">
                      اكتشف المزيد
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
              <span className="eyebrow">WHY MADAR</span>
              <h2>كل ما تحتاجه في منصة واحدة</h2>
              <p>
                أدوات تساعدك على اكتشاف الخامات والوصول إلى المتخصصين.
              </p>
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
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="join-section">
          <div className="join-content">
            <span className="eyebrow">JOIN MADAR</span>
            <h2>كن جزءًا من عالم الأحجار</h2>
            <p>
              سواء كنت مشتريًا أو تاجرًا أو صاحب ورشة أو شركة،
              اكتشف فرص التواصل والتعاون من خلال MADAR.
            </p>
            <button className="primary-button">
              انضم إلى MADAR
              <ArrowLeft size={18} />
            </button>
          </div>

          <div className="join-decoration">
            <Building2 size={110} strokeWidth={0.7} />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-main">
          <div className="footer-brand">
            <div className="brand">
              <span className="brand-symbol">
                <Gem size={26} />
              </span>
              <span className="brand-text">
                <strong>MADAR</strong>
                <small>عالم الأحجار</small>
              </span>
            </div>

            <p>
              منصة مصرية تجمع عالم الأحجار الطبيعية والصناعية
              والموردين والمتخصصين في مكان واحد.
            </p>
          </div>

          <div className="footer-column">
            <h4>اكتشف</h4>
            <button onClick={() => scrollTo("catalog")}>
              كتالوج الأحجار
            </button>
            <button onClick={() => scrollTo("suppliers")}>
              الموردون
            </button>
          </div>

          <div className="footer-column">
            <h4>المنصة</h4>
            <button onClick={() => scrollTo("about")}>عن MADAR</button>
            <button>تواصل معنا</button>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} MADAR. جميع الحقوق محفوظة.
          </span>
          <span>صُنع ليربط عالم الأحجار</span>
        </div>
      </footer>
    </div>
  );
}
