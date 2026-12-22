
import { lazy, Suspense, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import QRCode from "qrcode";
import { App as CapacitorApp } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";

import {
  Search,
  MessageCircle,
  Bell,
  Menu,
  X,
  Gem,
  ArrowLeft,
  Building2,
  Globe,
  UserRound,
  UsersRound,
  ArrowLeftRight,
  ShieldCheck,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  PackagePlus,
  Plus,
  LogOut,
  Home,
  Store,
  LayoutDashboard,
  Heart,
  Download,
  QrCode,
} from "lucide-react";












import { supabase } from "./lib/supabase";
import { prefetchPublicSections } from "./lib/sectionDataCache";
import "./lib/shatterTransition";
import "./lib/futureMotion";
import "./future-interface.css";

const CustomerSupportChat = lazy(() => import("./components/CustomerSupportChat"));
const StoneCatalog = lazy(() => import("./components/StoneCatalog"));
const MarketHighlights = lazy(() => import("./components/MarketHighlights"));
const AuthModal = lazy(() => import("./components/AuthModal"));
const GoogleProfileSetup = lazy(() => import("./components/GoogleProfileSetup"));
const TraderDashboard = lazy(() => import("./components/TraderDashboard"));
const BusinessDirectory = lazy(() => import("./components/BusinessDirectory"));
const AdminDashboard = lazy(() => import("./components/AdminDashboard"));
const PaidAdBooking = lazy(() => import("./components/PaidAdBooking"));
const UserProfile = lazy(() => import("./components/UserProfile"));
const PublicListingPage = lazy(() => import("./components/PublicListingPage"));
const MessagingCenter = lazy(() => import("./components/MessagingCenter"));

const PageLoading = () => <div className="catalog-status madar-page-loading" role="status" aria-live="polite">جارٍ تجهيز الصفحة…</div>;

type Language = "AR" | "EN";
type AuthMode = "login" | "register";
type Page = "home" | "market" | "favorites" | "dashboard" | "listing-create" | "traders" | "admin" | "profile" | "product" | "messages" | "notifications";
type Theme = "dark" | "light";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

const LOGO_URL = "/madar-icon.svg?v=5";

const heroSlides = [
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

const features = [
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

function getCurrentPage(): Page {
  const path = window.location.pathname.replace(/\/+$/, "");
  if (path === "/catalog") return "market";
  if (path === "/market" || path === "/compare") return "market";
  if (path === "/favorites") return "favorites";
  if (path === "/services" || path === "/suppliers") return "traders";
  if (path === "/dashboard/new-listing") return "listing-create";
  if (path === "/dashboard") return "dashboard";
  if (path === "/traders") return "traders";
  if (path === "/admin") return "admin";
  if (path === "/messages") return "messages";
  if (path === "/notifications") return "notifications";
  if (path === "/profile" || path.startsWith("/profile/")) return "profile";
  if (path.startsWith("/product/")) return "product";
  return "home";
}

function getProfileTargetId(): string | null {
  const path = window.location.pathname.replace(/\/+$/, "");
  return path.startsWith("/profile/") ? decodeURIComponent(path.slice(9)) : null;
}

type KnownGoogleAccount = { email: string; lastUsedAt: number };

function getKnownGoogleAccounts(): KnownGoogleAccount[] {
  try {
    const saved = JSON.parse(localStorage.getItem("madar-known-google-accounts") || "[]");
    return Array.isArray(saved) ? saved.filter((item) => typeof item?.email === "string").slice(0, 8) : [];
  } catch { return []; }
}

function rememberGoogleAccount(email: string, current: KnownGoogleAccount[]): KnownGoogleAccount[] {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return current;
  const next = [{ email: normalized, lastUsedAt: Date.now() }, ...current.filter((item) => item.email !== normalized)].slice(0, 8);
  try { localStorage.setItem("madar-known-google-accounts", JSON.stringify(next)); } catch { /* Keep account switching available for this session. */ }
  return next;
}

function forgetGoogleAccount(email: string, current: KnownGoogleAccount[]): KnownGoogleAccount[] {
  const normalized = email.trim().toLowerCase();
  const next = current.filter((item) => item.email.trim().toLowerCase() !== normalized);
  try { localStorage.setItem("madar-known-google-accounts", JSON.stringify(next)); } catch { /* The in-memory list is still updated. */ }
  return next;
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
function BrandLogo({ language, theme }: { language: Language; theme: Theme }) {
  const isArabic = language === "AR";

  return (
    <span
      className={`brand-lockup ${isArabic ? "brand-ar" : "brand-en"}`}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <img
        className="brand-logo"
        src={theme === "light" ? "/madar-icon-light.svg?v=1" : LOGO_URL + "?v=7"}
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

export default function App() {
  useEffect(() => {
    // Warm public marketplace data shortly after the first screen becomes interactive.
    // The same in-flight request/cache is consumed by the actual section components.
    const device = navigator as Navigator & {
      deviceMemory?: number;
      hardwareConcurrency?: number;
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    const connection = device.connection;
    // Avoid background database work on entry-level phones and constrained networks.
    if (
      connection?.saveData ||
      ["slow-2g", "2g", "3g"].includes(connection?.effectiveType || "") ||
      (device.deviceMemory !== undefined && device.deviceMemory <= 4) ||
      (device.hardwareConcurrency !== undefined && device.hardwareConcurrency <= 4)
    ) return;
    const timer = window.setTimeout(() => prefetchPublicSections(), 1800);
    return () => window.clearTimeout(timer);
  }, []);

  const liteMotion = document.documentElement.dataset.performance === "lite";
  const [menuOpen, setMenuOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [platformQrDataUrl, setPlatformQrDataUrl] = useState("");
  const [appInstalled, setAppInstalled] = useState(() => {
    const nav = navigator as Navigator & { standalone?: boolean };
    const isStandalone =
      window.matchMedia?.("(display-mode: standalone)").matches === true ||
      nav.standalone === true;
    if (isStandalone) {
      try { localStorage.setItem("madar-pwa-installed", "1"); } catch { /* Storage may be unavailable. */ }
      return true;
    }
    try {
      return localStorage.getItem("madar-pwa-installed") === "1";
    } catch {
      return false;
    }
  });
  const [search, setSearch] = useState("");
  const [traderCodeBusy, setTraderCodeBusy] = useState(false);
  const [traderCodeError, setTraderCodeError] = useState("");
  const [searchTarget, setSearchTarget] = useState<"market" | "traders">(() => getCurrentPage() === "traders" ? "traders" : "market");
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem("madar-language") === "EN" ? "EN" : "AR";
    } catch {
      return "AR";
    }
  });
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [authOpen, setAuthOpen] = useState(false);
  const [accountSwitcherOpen, setAccountSwitcherOpen] = useState(false);
  const [knownGoogleAccounts, setKnownGoogleAccounts] = useState<KnownGoogleAccount[]>(getKnownGoogleAccounts);

  useEffect(() => {
    if (!accountSwitcherOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAccountSwitcherOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [accountSwitcherOpen]);

  useEffect(() => {
    const handleDeletedAccount = (event: Event) => {
      const detail = (event as CustomEvent<{ email?: string }>).detail;
      if (detail?.email) {
        setKnownGoogleAccounts((current) => forgetGoogleAccount(detail.email!, current));
      }
    };
    window.addEventListener("madar:account-deleted", handleDeletedAccount);
    return () => window.removeEventListener("madar:account-deleted", handleDeletedAccount);
  }, []);
  const [accountSwitchBusy, setAccountSwitchBusy] = useState(false);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [page, setPage] = useState<Page>(getCurrentPage);
  const [activeSlide, setActiveSlide] = useState(0);
  type HomepageAd = {title:string;image_url:string;video_url:string|null;target_url:string};
  const [homepageAdvertisements, setHomepageAdvertisements] = useState<HomepageAd[]>([]);
  const [activeHomepageAdIndex, setActiveHomepageAdIndex] = useState(0);
  const homepageAdvertisement = homepageAdvertisements[activeHomepageAdIndex] ?? null;
  const [paidAdOpen, setPaidAdOpen] = useState(false);

  useEffect(() => {
    const client = supabase;
    if (page !== "home" || !client) return;
    let cancelled = false;
    const loadHomepageAdvertisement = async () => {
      const { data, error } = await client
        .from("hf_advertisements")
        .select("title,image_url,video_url,target_url,starts_at,ends_at")
        .eq("placement", "home_featured")
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      if (error) {
        console.error("MADAR homepage advertisement load failed:", error);
        return;
      }
      if (cancelled) return;
      const now = Date.now();
      const activeAds = (data ?? []).filter((ad) =>
        (!ad.starts_at || new Date(ad.starts_at).getTime() <= now) &&
        (!ad.ends_at || new Date(ad.ends_at).getTime() > now)
      ).map((ad) => ({ title: ad.title, image_url: ad.image_url, video_url: ad.video_url||null, target_url: ad.target_url }));
      setHomepageAdvertisements(activeAds);
      setActiveHomepageAdIndex(0);
    };
    void loadHomepageAdvertisement();
    const channel = client
      .channel("madar-homepage-advertisements")
      .on("postgres_changes", { event: "*", schema: "public", table: "hf_advertisements" }, () => {
        void loadHomepageAdvertisement();
      })
      .subscribe();
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void loadHomepageAdvertisement();
    };
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      void client.removeChannel(channel);
    };
  }, [page]);
  useEffect(() => {
    if (homepageAdvertisements.length < 2) return;
    const rotation = window.setInterval(() => {
      setActiveHomepageAdIndex((current) => (current + 1) % homepageAdvertisements.length);
    }, 8000);
    return () => window.clearInterval(rotation);
  }, [homepageAdvertisements.length]);

  const [heroTouchStartX, setHeroTouchStartX] = useState<number | null>(null);
  const [profileTargetId, setProfileTargetId] = useState<string | null>(getProfileTargetId);

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [accountWelcomeName, setAccountWelcomeName] = useState<string>("");
  const [authReady, setAuthReady] = useState(false);
  const [googleProfileSetupOpen, setGoogleProfileSetupOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPreviewRole, setAdminPreviewRole] = useState<"buyer" | "trader" | null>(null);
  const [adminCheckReady, setAdminCheckReady] = useState(false);
  const [isTrader, setIsTrader] = useState(false);
  const [dashboardInitialTab, setDashboardInitialTab] = useState<"profile" | "listings" | "inquiries">("profile");
  const [dashboardFocusListingForm, setDashboardFocusListingForm] = useState(false);
  const [dashboardListingRequest, setDashboardListingRequest] = useState(0);
  const [messageTraderId, setMessageTraderId] = useState<string | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notificationListingId, setNotificationListingId] = useState<number | null>(null);
  const [headerAvatar, setHeaderAvatar] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState("");
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [signOutErrorOpen, setSignOutErrorOpen] = useState(false);

  useEffect(() => {
    const standaloneQuery = window.matchMedia("(display-mode: standalone)");
    const syncInstalledState = () => {
      const nav = navigator as Navigator & { standalone?: boolean };
      if (standaloneQuery.matches || nav.standalone === true) {
        setAppInstalled(true);
        setInstallPrompt(null);
        try { localStorage.setItem("madar-pwa-installed", "1"); } catch { /* Storage may be unavailable. */ }
      }
    };
    const handleInstallPrompt = (event: Event) => {
      const nav = navigator as Navigator & { standalone?: boolean };
      if (standaloneQuery.matches || nav.standalone === true) {
        event.preventDefault();
        syncInstalledState();
        return;
      }
      // If the browser offers installation again, the app is no longer installed.
      try { localStorage.removeItem("madar-pwa-installed"); } catch { /* Storage may be unavailable. */ }
      setAppInstalled(false);
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const handleInstalled = () => {
      setAppInstalled(true);
      setInstallPrompt(null);
      try { localStorage.setItem("madar-pwa-installed", "1"); } catch { /* Storage may be unavailable. */ }
    };
    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    standaloneQuery.addEventListener("change", syncInstalledState);
    document.addEventListener("visibilitychange", syncInstalledState);
    window.addEventListener("pageshow", syncInstalledState);
    syncInstalledState();
    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
      standaloneQuery.removeEventListener("change", syncInstalledState);
      document.removeEventListener("visibilitychange", syncInstalledState);
      window.removeEventListener("pageshow", syncInstalledState);
    };
  }, []);

  useEffect(() => {
    if (!qrModalOpen) return;
    let cancelled = false;
    const createPlatformQr = async () => {
      try {
        const canvas = document.createElement("canvas");
        await QRCode.toCanvas(canvas, window.location.origin + "/", {
          width: 640,
          margin: 2,
          errorCorrectionLevel: "H",
          color: { dark: "#171713", light: "#FFFFFF" },
        });
        const context = canvas.getContext("2d");
        if (context) {
          const logo = new Image();
          logo.src = LOGO_URL;
          try {
            await new Promise<void>((resolve, reject) => {
              logo.onload = () => resolve();
              logo.onerror = () => reject(new Error("MADAR logo could not be loaded"));
            });
            const size = 116;
            const x = (canvas.width - size) / 2;
            const y = (canvas.height - size) / 2;
            context.fillStyle = "#FFFFFF";
            context.beginPath();
            context.arc(canvas.width / 2, canvas.height / 2, size / 2 + 13, 0, Math.PI * 2);
            context.fill();
            context.drawImage(logo, x, y, size, size);
          } catch {
            // Keep a fully scannable QR if the optional center logo cannot load.
          }
        }
        if (!cancelled) setPlatformQrDataUrl(canvas.toDataURL("image/png"));
      } catch (error) {
        console.error("MADAR platform QR generation failed:", error);
      }
    };
    void createPlatformQr();
    return () => { cancelled = true; };
  }, [qrModalOpen]);

  useEffect(() => {
    if (!qrModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setQrModalOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [qrModalOpen]);

  const t = translations[language];
  const isArabic = language === "AR";

  // Return from Google's external sign-in tab to Android and restore the Supabase session.
  useEffect(() => {
    const authClient = supabase;
    if (!Capacitor.isNativePlatform() || !authClient) return;
    let active = true;
    let listener: { remove: () => Promise<void> } | undefined;

    const handleOAuthCallback = async (url: string) => {
      try {
        const callback = new URL(url);
        if (callback.protocol !== "com.madar.marketplace:" || callback.hostname !== "login-callback") return;
        const fragment = new URLSearchParams(callback.hash.replace(/^#/, ""));
        const errorMessage = fragment.get("error_description") || callback.searchParams.get("error_description");
        if (errorMessage) throw new Error(errorMessage);
        const code = callback.searchParams.get("code");
        if (code) {
          const { error } = await authClient.auth.exchangeCodeForSession(url);
          if (error) throw error;
        } else {
          const access_token = fragment.get("access_token") || callback.searchParams.get("access_token");
          const refresh_token = fragment.get("refresh_token") || callback.searchParams.get("refresh_token");
          if (!access_token || !refresh_token) throw new Error("Google callback did not contain a Supabase session.");
          const { error } = await authClient.auth.setSession({ access_token, refresh_token });
          if (error) throw error;
        }
        await Browser.close();
      } catch (error) {
        console.error("MADAR Android Google callback failed:", error);
      }
    };

    void CapacitorApp.addListener("appUrlOpen", ({ url }) => {
      if (active) void handleOAuthCallback(url);
    }).then((handle) => {
      listener = handle;
      if (!active) void handle.remove();
    }).catch((error) => console.error("MADAR deep-link listener failed:", error));

    void CapacitorApp.getLaunchUrl().then((launch) => {
      if (active && launch?.url) return handleOAuthCallback(launch.url);
    }).catch((error) => console.error("MADAR launch URL check failed:", error));

    return () => {
      active = false;
      if (listener) void listener.remove();
    };
  }, []);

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
    } = supabase.auth.onAuthStateChange((event, session) => {
      authEventReceived = true;

      if (!mounted) return;

      const activeEmail = session?.user?.email ?? null;
      setUserEmail(activeEmail);
      if (activeEmail) setKnownGoogleAccounts((current) => rememberGoogleAccount(activeEmail, current));
      setUserId(session?.user?.id ?? null);
      setAuthReady(true);
      if (event === "PASSWORD_RECOVERY") {
        setPasswordRecovery(true);
        setAuthMode("login");
        setAuthOpen(true);
      }
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted || authEventReceived) return;

        if (error) {
          console.error("Session restore error:", error.message);
        }

        const activeEmail = data.session?.user?.email ?? null;
        setUserEmail(activeEmail);
        if (activeEmail) setKnownGoogleAccounts((current) => rememberGoogleAccount(activeEmail, current));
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
      setAccountWelcomeName("");
      return;
    }
    let active = true;
    void (async () => {
      try {
        const [profileResult, businessResult] = await Promise.all([
          supabase.from("hf_profiles").select("full_name").eq("user_id", userId).maybeSingle(),
          supabase.from("hf_business_profiles").select("business_name").eq("user_id", userId).maybeSingle(),
        ]);
        if (!active) return;
        setAccountWelcomeName(
          (businessResult.data?.business_name || profileResult.data?.full_name || "").trim()
        );
      } catch (error) {
        console.error("MADAR welcome name could not be loaded:", error);
        if (active) setAccountWelcomeName("");
      }
    })();
    return () => { active = false; };
  }, [userId]);

  // First-time Google users must complete their MADAR profile before using account features.
  useEffect(() => {
    if (!supabase || !userId) {
      setGoogleProfileSetupOpen(false);
      return;
    }
    let active = true;
    void (async () => {
      try {
        const { data, error } = await supabase
          .from("hf_profiles")
          .select("onboarding_complete")
          .eq("user_id", userId)
          .maybeSingle();
        if (!active) return;
        if (error) {
          console.error("MADAR Google profile check failed:", error);
          setGoogleProfileSetupOpen(true);
          return;
        }
        setGoogleProfileSetupOpen(data?.onboarding_complete !== true);
      } catch (error) {
        console.error("MADAR Google profile check failed:", error);
        if (active) setGoogleProfileSetupOpen(true);
      }
    })();
    return () => { active = false; };
  }, [userId]);

  useEffect(() => {
    // Fail closed immediately whenever the authenticated account changes.
    // This prevents the previous administrator's UI permission from carrying
    // over while Supabase restores or switches to another account.
    setIsAdmin(false);
    setAdminCheckReady(false);
    setIsTrader(false);

    if (!supabase || !userId) {
      setAdminCheckReady(true);
      return;
    }

    let active = true;
    void (async () => {
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (!active) return;
        if (userError || !user || user.id !== userId) {
          setIsAdmin(false);
          setIsTrader(false);
          setAdminCheckReady(true);
          return;
        }

        const [adminResult, rolesResult] = await Promise.all([
          supabase.rpc("hf_is_admin"),
          supabase.from("hf_account_roles").select("account_type").eq("user_id", userId),
        ]);
        if (!active) return;

        // Confirm the session did not change while the permission checks ran.
        const { data: { user: confirmedUser } } = await supabase.auth.getUser();
        if (!active) return;
        const sameUser = confirmedUser?.id === userId;
        setIsAdmin(sameUser && !adminResult.error && adminResult.data === true);
        setIsTrader(sameUser && !rolesResult.error && (rolesResult.data ?? []).some((row) => row.account_type === "trader"));
        setAdminCheckReady(true);
      } catch (error) {
        console.error("MADAR account capabilities", error);
        if (active) {
          setIsAdmin(false);
          setIsTrader(false);
          setAdminCheckReady(true);
        }
      }
    })();

    return () => { active = false; };
  }, [userId]);


  useEffect(() => {
    if (!supabase || !userId) { setUnreadNotifications(0); return; }
    const client = supabase;
    let active = true;
    const loadUnread = async () => {
      let unreadQuery = client.from("hf_notifications").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("is_read", false);
      if (isTrader && !isAdmin) unreadQuery = unreadQuery.eq("type", "inquiry");
      const { count, error } = await unreadQuery;
      if (active && !error) setUnreadNotifications(count ?? 0);
    };
    void loadUnread();
    // Do not filter UPDATE events by user_id: Postgres' default replica identity
    // may omit unchanged columns such as user_id from UPDATE payloads.
    const channel = client.channel("madar-header-notifications-" + userId)
      .on("postgres_changes", { event: "*", schema: "public", table: "hf_notifications" }, (payload) => {
        void loadUnread();
        if (payload.eventType === "INSERT") {
          const incoming = payload.new as { user_id?: string; type?: string; message_id?: string };
          if (incoming.user_id === userId && (!isTrader || incoming.type === "inquiry" || (isAdmin && incoming.type === "paid_ad_request")) && "Notification" in window && Notification.permission === "granted") {
            if (incoming.type === "inquiry") {
              new Notification("MADAR", { body: language === "AR" ? "وصلك استفسار جديد من أحد المشترين" : "A buyer sent you a new product inquiry", tag: "madar-inquiry-" + String((payload.new as { ref_id?: number }).ref_id ?? "new") });
            } else if (isAdmin && incoming.type === "paid_ad_request") {
              new Notification("MADAR — إعلان جديد للمراجعة", { body: (payload.new as { title?: string }).title || (language === "AR" ? "يوجد إعلان جديد يحتاج مراجعة وتجهيز." : "A new advertisement needs review."), tag: "madar-paid-ad-" + String((payload.new as { id?: number }).id ?? "new") });
            }
          }
        }
      })
      .subscribe();
    return () => { active = false; void client.removeChannel(channel); };
  }, [userId, language, isTrader, isAdmin]);

  // Keep the signed-in user's avatar in the global header, including after
  // profile-photo uploads made from the account page.
  useEffect(() => {
    if (!supabase || !userId) { setHeaderAvatar(null); return; }
    const client = supabase;
    let active = true;
    const refreshAvatar = async () => {
      const [publicResult, privateResult] = await Promise.all([
        client.from("hf_public_profiles").select("avatar_url").eq("user_id", userId).maybeSingle(),
        client.from("hf_profiles").select("avatar_url").eq("user_id", userId).maybeSingle(),
      ]);
      if (!active) return;
      const url = privateResult.data?.avatar_url || publicResult.data?.avatar_url || null;
      setHeaderAvatar(url);
    };
    void refreshAvatar();
    const handleAvatarUpdate = (event: Event) => {
      const detail = (event as CustomEvent<{ userId?: string; url?: string }>).detail;
      if (detail?.userId === userId && detail.url) setHeaderAvatar(detail.url);
      else void refreshAvatar();
    };
    window.addEventListener("madar:profile-avatar-updated", handleAvatarUpdate);
    const channel = client.channel("madar-header-avatar-" + userId)
      .on("postgres_changes", { event: "*", schema: "public", table: "hf_profiles", filter: "user_id=eq." + userId }, () => { void refreshAvatar(); })
      .subscribe();
    return () => { active = false; window.removeEventListener("madar:profile-avatar-updated", handleAvatarUpdate); void client.removeChannel(channel); };
  }, [userId]);

  function openMessages(_traderId: string | null = null) {
    navigateTo("/messages");
  }

  function openDeleteAccountDialog() {
    setDeletePhrase("");
    setDeleteError("");
    setDeleteDialogOpen(true);
  }

  async function handleDeleteAccount() {
    if (!supabase || !userId || deleteBusy) return;
    if (deletePhrase.trim() !== (isArabic ? "حذف حسابي" : "DELETE MY ACCOUNT")) {
      setDeleteError(isArabic ? "عبارة التأكيد غير مطابقة. لم يتم حذف الحساب." : "The confirmation phrase does not match. Your account has not been deleted.");
      return;
    }
    setDeleteBusy(true);
    setDeleteError("");
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !sessionData.session?.access_token) throw new Error("Authentication required");
      const { data, error } = await supabase.functions.invoke("madar-delete-account", {
        body: { confirm: "DELETE_MY_MADAR_ACCOUNT" },
        headers: { Authorization: "Bearer " + sessionData.session.access_token },
      });
      if (error || !data?.success) throw error || new Error(data?.error || "Account deletion failed");
      setDeleteDialogOpen(false);
      // Remove the deleted identity from this device's in-site account switcher.
      if (userEmail) setKnownGoogleAccounts((current) => forgetGoogleAccount(userEmail, current));
      await supabase.auth.signOut();
      setUserEmail(null);
      setUserId(null);
      setAuthOpen(false);
      navigateTo("/");
    } catch (error) {
      console.error("MADAR account deletion error:", error);
      setDeleteError(isArabic ? "تعذر حذف الحساب. حاول مرة أخرى أو تواصل مع الدعم." : "Unable to delete your account. Please try again or contact support.");
    } finally {
      setDeleteBusy(false);
    }
  }

  async function handleSignOut() {
    if (!supabase) return;

    // Detach this account's private push endpoint before signing out on a shared device.
    if (userId && "serviceWorker" in navigator) {
      try {
        const registration = await navigator.serviceWorker.getRegistration("/");
        const pushSubscription = await registration?.pushManager.getSubscription();
        if (pushSubscription) {
          await supabase.from("hf_push_subscriptions").delete()
            .eq("user_id", userId).eq("endpoint", pushSubscription.endpoint);
        }
      } catch (pushCleanupError) {
        console.warn("Could not detach MADAR push subscription on sign out:", pushCleanupError);
      }
    }

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Sign out error:", error.message);

      setSignOutErrorOpen(true);

      return;
    }

    setUserEmail(null);
    setUserId(null);
    setAuthOpen(false);
    navigateTo("/");
  }



  /* Automatic hero slideshow */
  useEffect(() => {
    const device = navigator as Navigator & {
      deviceMemory?: number;
      hardwareConcurrency?: number;
      connection?: { effectiveType?: string; saveData?: boolean };
    };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lowEnd = (device.deviceMemory !== undefined && device.deviceMemory <= 2) ||
      (device.hardwareConcurrency !== undefined && device.hardwareConcurrency <= 4) ||
      device.connection?.saveData ||
      ["slow-2g", "2g", "3g"].includes(device.connection?.effectiveType || "");

    if (reduceMotion || lowEnd) return;

    const interval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 9000);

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
    setPage(path === "/catalog" ? "market" : path === "/market" ? "market" : path === "/favorites" ? "favorites" : (path === "/services" || path === "/suppliers" || path === "/traders") ? "traders" : path === "/dashboard/new-listing" ? "listing-create" : path === "/dashboard" ? "dashboard" : path === "/admin" ? "admin" : path === "/messages" ? "messages" : path === "/notifications" ? "notifications" : path === "/profile" || path.startsWith("/profile/") ? "profile" : path.startsWith("/product/") ? "product" : "home");
    setProfileTargetId(path.startsWith("/profile/") ? decodeURIComponent(path.slice(9)) : null);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function startGoogleAccountFlow(targetEmail?: string, switchAccount = false) {
    if (!supabase || accountSwitchBusy) return;
    setAccountSwitchBusy(true);
    setAccountSwitcherOpen(false);
    try {
      if (switchAccount) {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
      }
      const isNative = Capacitor.isNativePlatform();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: isNative ? "com.madar.marketplace://login-callback" : window.location.origin,
          skipBrowserRedirect: isNative,
          queryParams: { prompt: "select_account", ...(targetEmail ? { login_hint: targetEmail } : {}) },
        },
      });
      if (error) throw error;
      if (isNative && data.url) await Browser.open({ url: data.url });
    } catch (error) {
      console.error("MADAR account switch failed:", error);
      setAccountSwitchBusy(false);
      setSignOutErrorOpen(true);
    }
  }

  function openMyProfile() {
    // Keep the account entry usable even if Supabase session restoration is slow.
    if (!authReady || !userId) { openAuth("register"); return; }
    navigateTo("/profile/" + userId);
  }

  function openTraderListings() {
    // The bottom navigation opens the product publishing form for traders.
    if (!userId || !isTrader) { openAuth("login"); return; }
    setDashboardInitialTab("listings");
    setDashboardFocusListingForm(true);
    navigateTo("/dashboard/new-listing");
  }

  function openMarket() {
    navigateTo("/market");
  }

  function openSavedOffers() {
    if (!authReady || !userId) { openAuth("login"); return; }
    navigateTo("/favorites");
  }


  function scrollTo(id: string) {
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
    setPasswordRecovery(false);
    setAuthMode(mode);
    setAuthOpen(true);
    setMenuOpen(false);
  }

  function changeSearchTarget(target: "market" | "traders") {
    setSearchTarget(target);
    setSearch("");
    setTraderCodeError("");
    navigateTo(target === "traders" ? "/traders" : "/market");
  }

  async function handleTraderCodeChange(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 12);
    setSearch(digits);
    setTraderCodeError("");
    if (digits.length !== 12 || traderCodeBusy || !supabase) return;
    setTraderCodeBusy(true);
    try {
      const { data, error } = await supabase
        .from("hf_public_profiles")
        .select("user_id, account_type")
        .eq("trader_code", digits)
        .eq("account_type", "trader")
        .maybeSingle();
      if (error) throw error;
      if (!data?.user_id) {
        setTraderCodeError(isArabic ? "كود التاجر غير صحيح. راجع الأرقام وحاول مرة أخرى." : "Invalid trader code. Check the 12 digits and try again.");
        return;
      }
      navigateTo("/profile/" + data.user_id);
    } catch (error) {
      console.error("MADAR trader code lookup failed:", error);
      setTraderCodeError(isArabic ? "تعذر فتح صفحة التاجر. حاول مرة أخرى." : "Could not open the trader profile. Please try again.");
    } finally {
      setTraderCodeBusy(false);
    }
  }

  function handleSearch() {
    if (searchTarget === "traders") {
      if (search.replace(/\D/g, "").length !== 12) {
        setTraderCodeError(isArabic ? "أدخل كود التاجر كاملًا، 12 رقمًا." : "Enter the complete 12-digit trader code.");
        return;
      }
      void handleTraderCodeChange(search);
      return;
    }
    navigateTo("/market");
  }

  async function handleInstallApp() {
    if (!installPrompt || appInstalled) return;
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setAppInstalled(true);
        try { localStorage.setItem("madar-pwa-installed", "1"); } catch { /* Storage may be unavailable. */ }
      }
    } catch (error) {
      console.error("MADAR app installation failed:", error);
    } finally {
      // A browser install prompt can only be used once.
      setInstallPrompt(null);
    }
  }



  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
    <div
      className="madar-app"
      dir={isArabic ? "rtl" : "ltr"}
      lang={language.toLowerCase()}
      data-theme={theme}
    >
      <motion.header className="header" initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}>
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
            <BrandLogo language={language} theme={theme} />
          </a>

          <nav className={`navigation ${menuOpen ? "open" : ""}`}>
            <button onClick={() => scrollTo("home")} type="button">
              {t.home}
            </button>

            <button onClick={openMarket} type="button">
              {isArabic ? "سوق العروض" : "Marketplace"}
            </button>

            <button onClick={() => navigateTo("/traders")} type="button">
              {isArabic ? "ابحث عن تاجر" : "Find a Trader"}
            </button>


            <button onClick={() => scrollTo("about")} type="button">
              {t.about}
            </button>



          </nav>

          {page === "home" && (
            <>
          <div className="header-search-row">
          <form
            className="header-search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              handleSearch();
            }}
          >
            <div className="header-search-modes" role="group" aria-label={isArabic ? "ابحث في" : "Search in"}>
              <button type="button" className={searchTarget === "market" ? "active" : ""} aria-pressed={searchTarget === "market"} onClick={() => changeSearchTarget("market")}>{isArabic ? "المنتجات" : "Products"}</button>
              <button type="button" className={searchTarget === "traders" ? "active" : ""} aria-pressed={searchTarget === "traders"} onClick={() => changeSearchTarget("traders")}>{isArabic ? "التجار" : "Traders"}</button>
            </div>
            <Search className="header-search-icon" size={19} aria-hidden="true" />
            <input
              type={searchTarget === "traders" ? "text" : "search"}
              inputMode={searchTarget === "traders" ? "numeric" : undefined}
              maxLength={searchTarget === "traders" ? 12 : undefined}
              dir={searchTarget === "traders" ? "ltr" : undefined}
              placeholder={searchTarget === "traders" ? (isArabic ? "أدخل كود التاجر المكوّن من 12 رقمًا" : "Enter the 12-digit trader code") : (isArabic ? "ابحث عن الرخام والجرانيت والكوارتز..." : "Search marble, granite, quartz...")}
              aria-label={searchTarget === "traders" ? (isArabic ? "كود التاجر المكون من 12 رقمًا" : "12-digit trader code") : (isArabic ? "البحث عن المنتجات" : "Search products")}
              value={search}
              disabled={searchTarget === "traders" && traderCodeBusy}
              onChange={(event) => searchTarget === "traders" ? void handleTraderCodeChange(event.target.value) : setSearch(event.target.value)}
            />
            {search && (
              <button
                className="header-search-clear"
                onClick={() => { setSearch(""); setTraderCodeError(""); }}
                aria-label={isArabic ? "مسح البحث" : "Clear search"}
                type="button"
              >
                <X size={15} />
              </button>
            )}
            {searchTarget === "traders" && (traderCodeBusy || traderCodeError) && (
              <small className={traderCodeError ? "header-trader-code-error" : "header-trader-code-status"} role={traderCodeError ? "alert" : "status"}>
                {traderCodeBusy ? (isArabic ? "جارٍ فتح صفحة التاجر…" : "Opening trader profile…") : traderCodeError}
              </small>
            )}
            <button className="header-search-submit" type="submit" aria-label={t.search}>
              <Search size={17} />
            </button>
          </form>
          <button className="header-qr-button" type="button" onClick={() => setQrModalOpen(true)} aria-label={isArabic ? "عرض رمز QR للمنصة" : "Show platform QR code"} title={isArabic ? "رمز QR للمنصة" : "Platform QR code"}>
            <QrCode size={19} strokeWidth={2.1} />
          </button>
          </div>
          {(installPrompt && !appInstalled || authReady && adminCheckReady && userId && isAdmin) && (
            <div className="header-install-group">
              {installPrompt && !appInstalled && <button className="header-install-button" type="button" onClick={() => void handleInstallApp()} aria-label={isArabic ? "ثبّت MADAR على هاتفك" : "Install MADAR"} title={isArabic ? "ثبّت MADAR على هاتفك" : "Install MADAR"}>
                <Download size={17} /><span>{isArabic ? "تثبيت التطبيق" : "Install app"}</span>
              </button>}
              {authReady && adminCheckReady && userId && isAdmin && <button className="header-admin-shortcut" onClick={() => navigateTo("/admin")} type="button"><ShieldCheck size={17}/><span>{isArabic ? "الإدارة" : "Admin"}</span></button>}
            </div>
          )}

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





            {userId && (
              <div className="madar-account-switcher-wrap">
                <button className="madar-account-switcher-trigger" type="button" aria-expanded={accountSwitcherOpen} onClick={() => setAccountSwitcherOpen((open) => !open)} disabled={accountSwitchBusy}>
                  <span className="madar-account-switcher-icon" aria-hidden="true"><UsersRound size={17} /><ArrowLeftRight size={12} /></span>
                  <span>{isArabic ? "تبديل الحسابات" : "Switch accounts"}</span>
                  <span className="madar-account-count">{knownGoogleAccounts.length || 1}</span>
                </button>
                {accountSwitcherOpen && createPortal(
                  <div className="madar-account-switcher-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setAccountSwitcherOpen(false); }}>
                    <div className="madar-account-switcher-panel" role="dialog" aria-modal="true" aria-label={isArabic ? "تبديل الحسابات" : "Switch accounts"} dir={isArabic ? "rtl" : "ltr"} onMouseDown={(event) => event.stopPropagation()}>
                    <div className="madar-account-switcher-heading">
                      <div className="madar-account-switcher-heading-copy">
                        <strong>{isArabic ? "حساباتك على MADAR" : "Your MADAR accounts"}</strong>
                        <small>{isArabic ? "اختر حسابًا للتبديل إليه" : "Choose an account to switch to"}</small>
                      </div>
                      <button className="madar-account-switcher-close" type="button" onClick={() => setAccountSwitcherOpen(false)} aria-label={isArabic ? "إغلاق نافذة تبديل الحسابات" : "Close account switcher"} title={isArabic ? "إغلاق" : "Close"}>
                        <X size={17} />
                      </button>
                    </div>
                    <div className="madar-account-switcher-list">
                      {(knownGoogleAccounts.length ? knownGoogleAccounts : (userEmail ? [{ email: userEmail, lastUsedAt: Date.now() }] : [])).map((account) => (
                        <button key={account.email} type="button" className={`madar-account-switcher-item ${account.email.toLowerCase() === (userEmail || "").toLowerCase() ? "is-current" : ""}`} onClick={() => { if (account.email.toLowerCase() !== (userEmail || "").toLowerCase()) void startGoogleAccountFlow(account.email, true); else setAccountSwitcherOpen(false); }} disabled={accountSwitchBusy}>
                          <span className="madar-account-avatar"><UserRound size={17} /></span>
                          <span className="madar-account-email">{account.email}<small>{account.email.toLowerCase() === (userEmail || "").toLowerCase() ? (isArabic ? "الحساب الحالي" : "Current account") : (isArabic ? "اضغط للتبديل" : "Tap to switch")}</small></span>
                          {account.email.toLowerCase() === (userEmail || "").toLowerCase() && <span className="madar-account-current-dot" />}
                        </button>
                      ))}
                    </div>
                    <button className="madar-account-add-button" type="button" onClick={() => void startGoogleAccountFlow(undefined, false)} disabled={accountSwitchBusy}>
                      <Plus size={17} /> {accountSwitchBusy ? (isArabic ? "جارٍ التحويل..." : "Please wait...") : (isArabic ? "إضافة حساب Google آخر" : "Add another Google account")}
                    </button>
                    <p className="madar-account-switcher-note">{isArabic ? "لا نحفظ كلمات المرور أو رموز الدخول على هذا الجهاز." : "Passwords and sign-in tokens are never stored here."}</p>
                    </div>
                  </div>,
                  document.body
                )}
              </div>
            )}
          </div>
            </>
          )}

        </div>
      </motion.header>

      <motion.div className="announcement" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
        <span>{userId ? (accountWelcomeName ? (isArabic ? `مرحباً، ${accountWelcomeName}` : `Welcome, ${accountWelcomeName}`) : (isArabic ? "مرحباً بك في MADAR" : "Welcome to MADAR")) : t.announcement}</span>
      </motion.div>

      <AnimatePresence mode="wait" initial={false}>
      <motion.main key={page} initial={liteMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.995 }} animate={liteMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }} exit={liteMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.998 }} transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}>
        <Suspense fallback={<PageLoading />}>
        {page === "messages" || page === "notifications" ? (
          <section className="catalog-page">
            <div className="catalog-page-top">
              <button className="catalog-back-button" onClick={() => navigateTo("/")} type="button"><ArrowLeft size={17} /> {t.backHome}</button>
              <span className="catalog-page-brand">MADAR / {isArabic ? (page === "messages" ? "الرسائل" : "الإشعارات") : (page === "messages" ? "MESSAGES" : "NOTIFICATIONS")}</span>
            </div>
            {page === "messages" ? <div className="madar-coming-soon-wrap"><div className="madar-coming-soon-card"><div className="madar-coming-soon-emblem"><MessageCircle size={28}/></div><span className="madar-coming-soon-kicker">{isArabic ? "تجربة MADAR تتطور" : "THE MADAR EXPERIENCE IS EVOLVING"}</span><h1>{isArabic ? "المحادثات قريبًا" : "Messaging is coming soon"}</h1><p>{isArabic ? "نعمل على إطلاق مساحة تواصل متكاملة تجمع التجار والعملاء داخل مدار. وحتى إطلاقها، يمكنك التواصل مباشرة مع التاجر عبر واتساب من صفحة معرضه." : "We are preparing a dedicated space that brings traders and customers together on MADAR. Until launch, you can contact traders through WhatsApp from their gallery page."}</p><div className="madar-coming-soon-rule"><span/></div><span className="madar-coming-soon-note">{isArabic ? "إمبراطورية الأحجار · MADAR" : "EMPIRE OF STONES · MADAR"}</span></div></div> : <MessagingCenter language={language} userId={userId} isTrader={isTrader} isAdmin={isAdmin} initialTraderId={messageTraderId} initialTab="notifications" onSignIn={() => openAuth("login")} onUnreadCountChange={setUnreadNotifications} onOpenInquiry={() => { setDashboardInitialTab("inquiries"); navigateTo("/dashboard"); }} onOpenAdminAds={() => navigateTo("/admin")} onOpenListing={(listingId) => { setNotificationListingId(listingId); navigateTo("/market"); }} />}
          </section>
        ) : page === "product" ? (
          <section className="catalog-page">
            <PublicListingPage language={language} listingId={Number(decodeURIComponent(window.location.pathname.replace(/\/+$/, "").split("/").pop() || ""))} />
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
              <>
                <UserProfile language={language} profileId={profileTargetId || userId} viewerId={userId} onDashboard={() => navigateTo("/dashboard")} onAddProduct={openTraderListings} onMessage={(traderId) => openMessages(traderId)} />
                {userId && (!profileTargetId || profileTargetId === userId) && (
                  <div className="profile-account-actions">
                    <button className="profile-account-button profile-delete-button" onClick={openDeleteAccountDialog} type="button">
                      <X size={18} aria-hidden="true" />
                      <span>{isArabic ? "حذف الحساب نهائيًا" : "Permanently delete account"}</span>
                      <span className="profile-account-hint">{isArabic ? "إجراء نهائي لا يمكن التراجع عنه" : "Permanent action — cannot be undone"}</span>
                    </button>
                    <button className="profile-account-button profile-logout-button" onClick={handleSignOut} type="button">
                      <LogOut size={18} aria-hidden="true" />
                      <span>{t.logout}</span>
                      <span className="profile-account-hint">{isArabic ? "الخروج بأمان من حسابك" : "Securely sign out of your account"}</span>
                    </button>
                  </div>
                )}
              </>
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
        ) : page === "market" || page === "favorites" ? (
          <section className="catalog-page">
            <div className="catalog-page-top">
              <button className="catalog-back-button" onClick={() => navigateTo("/")} type="button">
                <ArrowLeft size={17} /> {t.backHome}
              </button>
              <span className="catalog-page-brand">MADAR / {page === "favorites" ? (isArabic ? "المفضلة" : "FAVORITES") : (isArabic ? "سوق العروض" : "MARKETPLACE")}</span>
            </div>
            {page === "favorites" && !userId ? (
              <div className="catalog-status" role="status">
                <Heart size={34} />
                <h2>{isArabic ? "المنتجات المحفوظة" : "Saved products"}</h2>
                <p>{isArabic ? "سجّل الدخول لعرض المنتجات التي حفظتها." : "Sign in to view the products you saved."}</p>
                <button className="primary-button" onClick={() => openAuth("login")} type="button">{isArabic ? "تسجيل الدخول" : "Sign in"}</button>
              </div>
            ) : (
              <StoneCatalog language={language} mode="buy" initialSearch={page === "favorites" ? "" : search} savedOnly={page === "favorites"} initialListingId={page === "market" ? notificationListingId ?? undefined : undefined} />
            )}
          </section>
        ) : page === "traders" ? (
          <section className="catalog-page">
            <div className="catalog-page-top">
              <button className="catalog-back-button" onClick={() => navigateTo("/")} type="button"><ArrowLeft size={17} /> {t.backHome}</button>
              <span className="catalog-page-brand">MADAR / {isArabic ? "دليل التجار" : "TRADER DIRECTORY"}</span>
            </div>
            <BusinessDirectory language={language} onSignIn={() => openAuth("login")} tradersOnly initialQuery={search} onProfile={(id) => navigateTo("/profile/" + id)} onMessage={(id) => openMessages(id)} />
          </section>
        ) : page === "admin" ? (
          adminPreviewRole ? (
            <section className="catalog-page admin-mode-preview">
              <div className="catalog-page-top">
                <button className="catalog-back-button" onClick={() => { setAdminPreviewRole(null); navigateTo("/admin"); }} type="button"><ArrowLeft size={17}/>{isArabic ? "العودة للإدارة" : "Back to administration"}</button>
                <span className="catalog-page-brand">MADAR / {adminPreviewRole === "buyer" ? (isArabic ? "وضع المشتري" : "BUYER MODE") : (isArabic ? "وضع التاجر" : "TRADER MODE")}</span>
              </div>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap",padding:"14px 18px",margin:"0 0 18px",border:"1px solid var(--gold, #c7a45b)",borderRadius:16,background:"var(--surface, rgba(20,20,20,.06))"}}>
                <div><strong>{isArabic ? "أنت تتصفح المنصة بوضع تجريبي للمدير" : "Administrator preview mode"}</strong><div style={{fontSize:13,opacity:.78,marginTop:4}}>{isArabic ? "حسابك وصلاحيات الإدارة لم تتغير." : "Your administrator account and permissions are unchanged."}</div></div>
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  <button type="button" className="secondary-button" onClick={() => setAdminPreviewRole("buyer")}>{isArabic ? "المشتري" : "Buyer"}</button>
                  <button type="button" className="secondary-button" onClick={() => setAdminPreviewRole("trader")}>{isArabic ? "التاجر" : "Trader"}</button>
                  <button type="button" className="primary-button" onClick={() => { setAdminPreviewRole(null); navigateTo("/admin"); }}>{isArabic ? "إنهاء التبديل" : "Exit preview"}</button>
                </div>
              </div>
              {adminPreviewRole === "buyer" ? (
                <StoneCatalog language={language} mode="buy" initialSearch={search} />
              ) : (
                <TraderDashboard language={language} isAdminPreview initialTab="profile" onOpenCreateListing={() => navigateTo("/dashboard/new-listing")} onOpenProfile={() => userId ? navigateTo("/profile/" + userId) : openAuth("login")} onBrowse={() => navigateTo("/market")} />
              )}
            </section>
          ) : (
            <section className="catalog-page">
              <div className="catalog-page-top">
                <button className="catalog-back-button" onClick={() => navigateTo("/")} type="button"><ArrowLeft size={17}/>{t.backHome}</button>
                <span className="catalog-page-brand">MADAR / ADMIN</span>
              </div>
              <AdminDashboard language={language} onSwitchMode={setAdminPreviewRole} />
            </section>
          )
        ) : page === "listing-create" ? (
          <section className="catalog-page trader-create-route">
            <div className="catalog-page-top trader-page-top">
              <button className="catalog-back-button" onClick={() => navigateTo("/dashboard")} type="button">
                <ArrowLeft size={17} /> {isArabic ? "العودة إلى لوحة التاجر" : "Back to trader workspace"}
              </button>
              <span className="catalog-page-brand">MADAR / {isArabic ? "إضافة منتج إلى المعرض" : "ADD TO SHOWROOM"}</span>
            </div>
            <TraderDashboard language={language} initialTab="listings" focusListingForm standaloneCreate onExitStandalone={() => { setDashboardInitialTab("listings"); navigateTo("/dashboard"); }} onOpenProfile={() => userId ? navigateTo("/profile/" + userId) : openAuth("login")} onBrowse={() => navigateTo("/market")} />
          </section>
        ) : page === "dashboard" ? (
          <section className="catalog-page">
            <div className="catalog-page-top trader-page-top">
              <div className="trader-page-actions">
                <button className="catalog-back-button" onClick={() => navigateTo("/")} type="button">
                  <ArrowLeft size={17} /> {t.backHome}
                </button>
              </div>
              <span className="catalog-page-brand">MADAR / {isArabic ? "لوحة التاجر" : "TRADER WORKSPACE"}</span>
            </div>
            <TraderDashboard language={language} initialTab={dashboardInitialTab} onOpenCreateListing={() => navigateTo("/dashboard/new-listing")} onOpenProfile={() => userId ? navigateTo("/profile/" + userId) : openAuth("login")} onBrowse={() => navigateTo("/market")} />
          </section>
        ) : (
          <>
            <section
              className="hero"
              id="home"
              onTouchStart={(event) => setHeroTouchStartX(event.changedTouches[0]?.clientX ?? null)}
              onTouchEnd={(event) => {
                if (heroTouchStartX === null) return;
                const deltaX = event.changedTouches[0]?.clientX - heroTouchStartX;
                if (Math.abs(deltaX) >= 45) {
                  if (deltaX < 0) showNextSlide();
                  else showPreviousSlide();
                }
                setHeroTouchStartX(null);
              }}
              onTouchCancel={() => setHeroTouchStartX(null)}
            >
              <div className="hero-background" aria-hidden="true">
                {heroSlides.map((slide, index) => (
                  <div
                    key={slide.image}
                    className={`hero-slide ${
                      index === activeSlide ? "active" : ""
                    } ${
                      index === activeSlide || index === (activeSlide + 1) % heroSlides.length ? "loaded" : ""
                    }`}
                    style={{
                      backgroundImage: index === activeSlide || index === (activeSlide + 1) % heroSlides.length
                        ? `url("${slide.image}")`
                        : "none",
                    }}
                    aria-hidden="true"
                  />
                ))}
              </div>

              <div className="hero-content">
                <div className="hero-label">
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
                    onClick={openMarket}
                    type="button"
                  >
                    {isArabic ? "تصفح المنتجات" : "Browse products"}
                    <ArrowLeft size={18} />
                  </button>

                  <button
                    className="secondary-button"
                    onClick={() => navigateTo("/suppliers")}
                    type="button"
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
                </div>

                <div className="decoration-caption">
                  <small>EMPIRE OF STONES</small>
                  <strong>MADAR</strong>
                </div>
              </div>

              <div className="hero-bottom">
                <span>
                  {String(activeSlide + 1).padStart(2, "0")} / 08
                </span>

                <span className="hero-line" />

                <span>
                  {isArabic
                    ? heroSlides[activeSlide].labelAR
                    : heroSlides[activeSlide].labelEN}
                </span>
              </div>

              <div className="hero-pagination" role="group" aria-label={isArabic ? "اختيار صورة الخلفية" : "Choose background image"}>
                {heroSlides.map((slide, index) => (
                  <button key={slide.image} type="button" className={`hero-pagination-dot ${index === activeSlide ? "active" : ""}`} aria-label={isArabic ? `الصورة ${index + 1}` : `Slide ${index + 1}`} aria-current={index === activeSlide ? "true" : undefined} onClick={() => setActiveSlide(index)} />
                ))}
              </div>

            </section>

            <section className={`madar-ad-space ${homepageAdvertisement ? "has-live-ad" : ""}`} aria-labelledby="madar-ad-title">
              {homepageAdvertisement ? (
                <a className="madar-live-ad" href={homepageAdvertisement.target_url} target="_blank" rel="noopener noreferrer" aria-label={homepageAdvertisement.title}>
                  {homepageAdvertisement.video_url ? <video className="madar-live-ad-media" src={homepageAdvertisement.video_url} autoPlay muted loop playsInline preload="metadata" aria-label={homepageAdvertisement.title} onError={() => { setHomepageAdvertisements((current) => current.filter((_, index) => index !== activeHomepageAdIndex)); setActiveHomepageAdIndex(0); }} /> : <img className="madar-live-ad-media" src={homepageAdvertisement.image_url} alt={homepageAdvertisement.title} loading="lazy" onError={() => { setHomepageAdvertisements((current) => current.filter((_, index) => index !== activeHomepageAdIndex)); setActiveHomepageAdIndex(0); }} />}
                  <span className="madar-live-ad-copy">
                    <span className="madar-ad-eyebrow"><span className="madar-ad-status-dot" />{isArabic ? "إعلان مميز" : "FEATURED ADVERTISEMENT"}</span>
                    <strong id="madar-ad-title">{homepageAdvertisement.title}</strong>
                    <span>{isArabic ? "اضغط لمعرفة المزيد" : "Click to learn more"}</span>
                  </span>
                </a>
              ) : (
                <>
                  <div className="madar-ad-copy">
                    <span className="madar-ad-eyebrow">
                      <span className="madar-ad-status-dot" />
                      {isArabic ? "مساحة إعلانية مميزة" : "FEATURED ADVERTISING SPACE"}
                    </span>
                    <h2 id="madar-ad-title">{isArabic ? "ضع إعلانك هنا" : "Place your ad here"}</h2>
                    <p>{isArabic ? "اعرض علامتك التجارية أمام جمهور MADAR، وعرّف المهتمين بخدماتك ومنتجاتك من خلال مساحة إعلانية أنيقة داخل المنصة." : "Put your brand in front of the MADAR audience with a premium advertising space inside the platform."}</p>
                    <div className="madar-ad-footer">
                      <span>{isArabic ? "للشركات والعلامات التجارية" : "For companies and brands"}</span>
                      <span className="madar-ad-separator" />
                      <span>{isArabic ? "تصميم متناسق مع هوية MADAR" : "Designed for the MADAR experience"}</span>
                    </div>
                  </div>
                  <div className="madar-ad-art" aria-hidden="true">
                    <span className="madar-ad-art-ring madar-ad-art-ring-one" />
                    <span className="madar-ad-art-ring madar-ad-art-ring-two" />
                    <span className="madar-ad-art-frame">
                      <span className="madar-ad-art-label">YOUR BRAND</span>
                      <span className="madar-ad-art-line" />
                      <span className="madar-ad-art-line short" />
                    </span>
                    <span className="madar-ad-art-caption">ADVERTISE WITH MADAR</span>
                  </div>
                </>
              )}
            </section>
            <div className="madar-ad-booking-cta">
              <button type="button" onClick={() => { if (!userId) { setAuthMode("login"); setAuthOpen(true); return; } setPaidAdOpen(true); }}>
                {isArabic ? "أعلن معنا الآن" : "Advertise with MADAR"} <ArrowLeft size={17}/>
              </button>
            </div>

            <MarketHighlights
              language={language}
              isTrader={isTrader}
              isAuthenticated={Boolean(userId)}
              authReady={authReady}
              onBrowse={openMarket}
              onTraderListings={openTraderListings}
              onAccount={openMyProfile}
              onProfile={(id) => navigateTo("/profile/" + id)}
            />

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
                {features.map((feature, index) => {
                  const Icon = feature.icon;

                  return (
                    <motion.div
                      className="feature-card"
                      key={feature.title}
                      initial={liteMotion ? { opacity: 0 } : { opacity: 0, y: 24, rotateX: 4 }}
                      whileInView={liteMotion ? { opacity: 1 } : { opacity: 1, y: 0, rotateX: 0 }}
                      viewport={{ once: true, amount: 0.18 }}
                      transition={{ duration: 0.55, delay: index * 0.09, ease: [0.22, 1, 0.36, 1] }}
                      whileHover={document.documentElement.dataset.performance === "lite" ? undefined : { y: -7, rotateX: 2, rotateY: -1 }}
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
                    </motion.div>
                  );
                })}
              </div>
            </section>

          </>
        )}
        </Suspense>
      </motion.main>
      </AnimatePresence>

      <motion.footer className={`footer${page === "product" ? " footer-product-hidden" : ""}`}>
        <div className="footer-main">
          <div className="footer-brand">
            <a
              className="brand"
              href="/"
              aria-label="MADAR Home"
            >
              <BrandLogo language={language} theme={theme} />
            </a>

            <p>{t.footerDescription}</p>
          </div>

          <div className="footer-column">
            <h4>{t.discover}</h4>

            <button onClick={() => openMarket()} type="button">
              {isArabic ? "سوق المنتجات" : "Products"}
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


        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} MADAR. {t.rights}
          </span>

          <span>{t.footerTagline}</span>
        </div>
      </motion.footer>


      <motion.nav initial={false} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.35, delay: 0.06 }} className="madar-bottom-nav" aria-label={isArabic ? "التنقل الرئيسي" : "Main navigation"}>
        <button type="button" className={page === "home" ? "active" : ""} aria-current={page === "home" ? "page" : undefined} onClick={() => navigateTo("/")}>
          <Home size={20} strokeWidth={page === "home" ? 2.4 : 1.9}/><span>{isArabic ? "الرئيسية" : "Home"}</span>
        </button>
        <button type="button" className={page === "market" ? "active" : ""} aria-current={page === "market" ? "page" : undefined} onClick={openMarket}>
          <Store size={20} strokeWidth={page === "market" ? 2.4 : 1.9}/><span>{isArabic ? "السوق" : "Market"}</span>
        </button>
        {(isTrader || (isAdmin && adminPreviewRole === "trader")) ? (
          <button type="button" className="madar-bottom-nav-create" onClick={openTraderListings} aria-label={isArabic ? "مساحة التاجر" : "Trader workspace"} title={isArabic ? "مساحة التاجر" : "Trader workspace"}>
            <Plus size={21} strokeWidth={2.6}/><span>{isArabic ? "إضافة" : "Create"}</span>
          </button>
        ) : (
          <button type="button" className={page === "favorites" ? "active" : ""} aria-current={page === "favorites" ? "page" : undefined} onClick={openSavedOffers}>
            <Heart size={20} strokeWidth={page === "favorites" ? 2.4 : 1.9} fill={page === "favorites" ? "currentColor" : "none"}/><span>{isArabic ? "المفضلة" : "Saved"}</span>
          </button>
        )}
        <button type="button" className={page === "notifications" ? "active" : ""} aria-current={page === "notifications" ? "page" : undefined} onClick={() => userId ? navigateTo("/notifications") : openAuth("login")}>
          <span className="madar-bottom-nav-icon"><Bell size={20} strokeWidth={page === "notifications" ? 2.4 : 1.9}/>{unreadNotifications > 0 && <i>{unreadNotifications > 99 ? "99+" : unreadNotifications}</i>}</span><span>{isArabic ? "الإشعارات" : "Alerts"}</span>
        </button>
        <button type="button" className={page === "profile" ? "active" : ""} aria-current={page === "profile" ? "page" : undefined} onClick={openMyProfile}>
          {headerAvatar ? <img className="madar-bottom-nav-avatar" src={headerAvatar} alt=""/> : <UserRound size={20} strokeWidth={page === "profile" ? 2.4 : 1.9}/>}<span>{isArabic ? "حسابي" : "Account"}</span>
        </button>
      </motion.nav>


      {qrModalOpen && (
        <div className="madar-platform-qr-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setQrModalOpen(false); }}>
          <section className="madar-platform-qr-modal" role="dialog" aria-modal="true" aria-labelledby="madar-platform-qr-title" dir={isArabic ? "rtl" : "ltr"}>
            <button className="madar-platform-qr-close" type="button" onClick={() => setQrModalOpen(false)} aria-label={isArabic ? "إغلاق" : "Close"}><X size={20}/></button>
            <div className="madar-platform-qr-brand">
              <img src={LOGO_URL} alt="MADAR"/>
              <div><strong>MADAR</strong><span>إمبراطورية الأحجار</span><small>EMPIRE OF STONES</small></div>
            </div>
            <span className="madar-platform-qr-eyebrow">{isArabic ? "شارك عالم MADAR" : "SHARE THE WORLD OF MADAR"}</span>
            <h2 id="madar-platform-qr-title">{isArabic ? "امسح الرمز وافتح المنصة فورًا" : "Scan to open MADAR instantly"}</h2>
            <p className="madar-platform-qr-description">{isArabic ? "وجّه كاميرا هاتفك إلى الرمز لزيارة المنصة مباشرة." : "Point your phone camera at the code to visit the platform."}</p>
            <div className="madar-platform-qr-image-wrap">
              {platformQrDataUrl ? <img className="madar-platform-qr-image" src={platformQrDataUrl} alt={isArabic ? "رمز QR لفتح منصة MADAR" : "QR code to open MADAR"}/> : <div className="madar-platform-qr-loading"><QrCode size={42}/><span>{isArabic ? "جارٍ تجهيز الرمز..." : "Preparing your QR code..."}</span></div>}
            </div>
            <a className="madar-platform-qr-url" href={window.location.origin + "/"} target="_blank" rel="noreferrer">{window.location.origin}</a>
            <div className="madar-platform-qr-actions">
              <a className="madar-platform-qr-download" href={platformQrDataUrl || undefined} download="MADAR-Platform-QR.png" aria-disabled={!platformQrDataUrl} onClick={(event) => { if (!platformQrDataUrl) event.preventDefault(); }}>
                <Download size={17}/>{isArabic ? "تحميل رمز QR" : "Download QR code"}
              </a>
              <button className="madar-platform-qr-copy" type="button" onClick={() => { void navigator.clipboard?.writeText(window.location.origin + "/").catch(() => undefined); }}>
                {isArabic ? "نسخ الرابط" : "Copy link"}
              </button>
            </div>
            <small className="madar-platform-qr-footnote">{isArabic ? "MADAR — إمبراطورية الأحجار" : "MADAR — Empire of Stones"}</small>
          </section>
        </div>
      )}

      {signOutErrorOpen && (
        <div className="madar-confirm-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSignOutErrorOpen(false); }}>
          <section className="madar-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="madar-signout-error-title" dir={isArabic ? "rtl" : "ltr"}>
            <div className="madar-confirm-icon"><ShieldCheck size={25}/></div>
            <span className="madar-confirm-eyebrow">MADAR / {isArabic ? "تنبيه أمني" : "ACCOUNT NOTICE"}</span>
            <h2 id="madar-signout-error-title">{isArabic ? "تعذر تغيير الحساب" : "Unable to change account"}</h2>
            <p>{isArabic ? "لم نتمكن من إكمال العملية الآن. تحقق من اتصالك وحاول مرة أخرى." : "We couldn't complete this account action. Check your connection and try again."}</p>
            <div className="madar-confirm-actions" style={{gridTemplateColumns:"1fr"}}>
              <button type="button" className="madar-confirm-cancel" onClick={() => setSignOutErrorOpen(false)}>{isArabic ? "حسنًا" : "Got it"}</button>
            </div>
          </section>
        </div>
      )}

      {deleteDialogOpen && (
        <div className="madar-delete-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleteBusy) setDeleteDialogOpen(false); }}>
          <section className="madar-delete-dialog" role="dialog" aria-modal="true" aria-labelledby="madar-delete-title" dir={isArabic ? "rtl" : "ltr"}>
            <button className="madar-delete-close" type="button" aria-label={isArabic ? "إغلاق" : "Close"} disabled={deleteBusy} onClick={() => setDeleteDialogOpen(false)}><X size={19}/></button>
            <div className="madar-delete-symbol"><X size={27}/></div>
            <span className="madar-delete-kicker">MADAR / {isArabic ? "أمان الحساب" : "ACCOUNT SECURITY"}</span>
            <h2 id="madar-delete-title">{isArabic ? "تأكيد حذف الحساب" : "Confirm account deletion"}</h2>
            <p className="madar-delete-warning">{isArabic ? "أنت على وشك حذف حسابك نهائيًا وكل البيانات المرتبطة به. لا يمكن التراجع عن هذا الإجراء." : "You are about to permanently delete your account and all associated data. This action cannot be undone."}</p>
            <label className="madar-delete-label" htmlFor="madar-delete-phrase">{isArabic ? "للتأكيد، اكتب العبارة التالية كما هي:" : "To confirm, type the following phrase exactly:"}</label>
            <strong className="madar-delete-required-phrase">{isArabic ? "حذف حسابي" : "DELETE MY ACCOUNT"}</strong>
            <input id="madar-delete-phrase" className="madar-delete-input" value={deletePhrase} onChange={(event) => { setDeletePhrase(event.target.value); setDeleteError(""); }} placeholder={isArabic ? "اكتب عبارة التأكيد هنا" : "Type the confirmation phrase"} autoComplete="off" />
            {deleteError && <p className="madar-delete-error" role="alert">{deleteError}</p>}
            <div className="madar-delete-actions">
              <button type="button" className="madar-delete-cancel" disabled={deleteBusy} onClick={() => setDeleteDialogOpen(false)}>{isArabic ? "إلغاء والاحتفاظ بالحساب" : "Cancel and keep account"}</button>
              <button type="button" className="madar-delete-confirm" disabled={deleteBusy || deletePhrase.trim() !== (isArabic ? "حذف حسابي" : "DELETE MY ACCOUNT")} onClick={() => void handleDeleteAccount()}>{deleteBusy ? (isArabic ? "جارٍ حذف الحساب..." : "Deleting account...") : (isArabic ? "تأكيد الحذف النهائي" : "Permanently delete account")}</button>
            </div>
          </section>
        </div>
      )}

      {page !== "admin" && <Suspense fallback={null}><CustomerSupportChat language={language} /></Suspense>}

      {googleProfileSetupOpen && userId && <Suspense fallback={<PageLoading />}>
        <GoogleProfileSetup
          language={language}
          userId={userId}
          onComplete={() => {
            setGoogleProfileSetupOpen(false);
            navigateTo("/profile/" + userId);
          }}
        />
      </Suspense>}

      {paidAdOpen && userId && <Suspense fallback={<PageLoading />}><PaidAdBooking language={language} userId={userId} onClose={() => setPaidAdOpen(false)} /></Suspense>}

      <Suspense fallback={null}><AuthModal
        open={authOpen}
        initialMode={authMode}
        language={language}
        passwordRecovery={passwordRecovery}
        onClose={() => { setAuthOpen(false); setPasswordRecovery(false); }}
      /></Suspense>
    </div>
    </MotionConfig>
  );
}
