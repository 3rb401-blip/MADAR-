import { MessageCircle, ShieldCheck } from "lucide-react";

export type Language = "AR" | "EN";
export type AuthMode = "login" | "register";
export type Page = "home" | "market" | "favorites" | "dashboard" | "listing-create" | "traders" | "admin" | "profile" | "product" | "messages" | "notifications";
export type Theme = "dark" | "light";

export type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export const LOGO_URL = "/madar-icon.svg?v=5";

export const heroSlides = [
  {
    image: "https://marbex.net/images/stones/galalah-classic/galalah-classic-2.webp",
    labelAR: "من قلب محاجر الرخام",
    labelEN: "FROM THE MARBLE QUARRY",
    alt: "محجر رخام طبيعي واسع وكتل حجرية ضخمة",
  },
  {
    image: "https://images.pexels.com/photos/37845017/pexels-photo-37845017.jpeg?auto=compress&cs=tinysrgb&w=2400",
    labelAR: "الكتل الحجرية الخام",
    labelEN: "RAW STONE BLOCKS",
    alt: "كتل رخام بيضاء ضخمة داخل المحجر",
  },
  {
    image: "https://images.pexels.com/photos/36499163/pexels-photo-36499163.jpeg?auto=compress&cs=tinysrgb&w=2400",
    labelAR: "قوة الطبيعة ودقة الاستخراج",
    labelEN: "NATURE AND PRECISION",
    alt: "مشهد واسع لمحجر رخام ومدرجات استخراج الحجر",
  },
  {
    image: "https://images.pexels.com/photos/30112371/pexels-photo-30112371.jpeg?auto=compress&cs=tinysrgb&w=2400",
    labelAR: "تنوع الألواح والخامات",
    labelEN: "STONE SLABS & MATERIALS",
    alt: "ألواح جرانيت ورخام متنوعة داخل مصنع",
  },
  {
    image: "https://images.pexels.com/photos/30112373/pexels-photo-30112373.jpeg?auto=compress&cs=tinysrgb&w=2400",
    labelAR: "تقنيات تقطيع متطورة",
    labelEN: "ADVANCED STONE CUTTING",
    alt: "ماكينة صناعية لتقطيع ألواح الجرانيت",
  },
  {
    image: "https://images.pexels.com/photos/30112375/pexels-photo-30112375.jpeg?auto=compress&cs=tinysrgb&w=2400",
    labelAR: "التصنيع باحترافية",
    labelEN: "PRECISION MANUFACTURING",
    alt: "معدات تصنيع ومعالجة الحجر الطبيعي داخل المصنع",
  },
  {
    image: "https://images.pexels.com/photos/14225905/pexels-photo-14225905.jpeg?auto=compress&cs=tinysrgb&w=2400",
    labelAR: "حرفية تشكيل الحجر",
    labelEN: "THE CRAFT OF STONE",
    alt: "حرفيون يعملون على قص ألواح الرخام",
  },
  {
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2400&q=85",
    labelAR: "الرخام في أرقى المساحات",
    labelEN: "MARBLE IN LUXURY SPACES",
    alt: "تصميم داخلي فاخر يبرز استخدام الرخام",
  },
  {
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=2400&q=85",
    labelAR: "جمال الخامات الطبيعية",
    labelEN: "NATURAL MATERIALS",
    alt: "تصميم معماري معاصر بخامات طبيعية",
  },
  {
    image: "https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=2400&q=85",
    labelAR: "من الحجر إلى العمارة",
    labelEN: "FROM STONE TO ARCHITECTURE",
    alt: "مساحة معمارية راقية بتشطيبات حجرية",
  },
];

export const features = [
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

export const translations = {
  AR: {
    home: "الرئيسية",
    catalog: "سوق المنتجات",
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
    exploreCatalog: "تصفح المنتجات",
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
    catalogLabel: "السوق",
    lightMode: "الوضع الفاتح",
    darkMode: "الوضع الداكن",
    previousSlide: "الصورة السابقة",
    nextSlide: "الصورة التالية",
  },

  EN: {
    home: "Home",
    catalog: "Products",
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
    exploreCatalog: "Browse products",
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
    catalogLabel: "MARKETPLACE",
    lightMode: "Light mode",
    darkMode: "Dark mode",
    previousSlide: "Previous image",
    nextSlide: "Next image",
  },
};
