
/* =========================================================
   HAJAR FUSION — Application Core
   Version: 2.2
   Bilingual • Responsive • Supabase
   ========================================================= */

(() => {
  "use strict";

  /* =========================================================
     1. SUPABASE CONFIGURATION
  ========================================================= */

  const SUPABASE_URL = "https://oomfogjtaxdydecucmne.supabase.co";
  const SUPABASE_KEY = "sb_publishable_tuWSVCnLuQvaS_bWfUUC5g__Ryn7eqv";

  let db = null;
  let currentUser = null;
  let currentSession = null;

  let currentLanguage = "ar";

  try {
    currentLanguage =
      localStorage.getItem("hf_language") === "en" ? "en" : "ar";
  } catch (error) {
    console.warn("[HAJAR FUSION] Language storage unavailable.");
  }

  let selectedStoneId = null;
  let selectedStoneName = "";

  let allStones = [];
  let allCategories = [];
  let allListings = [];

  let userRoles = [];
  let activeAccountType = null;

  let authInitialized = false;
  let authListenerRegistered = false;

  const $ = (id) => document.getElementById(id);

  /* =========================================================
     2. TRANSLATIONS
  ========================================================= */

  const translations = {
    ar: {
      navHome: "الرئيسية",
      navCatalog: "كتالوج الأحجار",
      navMarket: "السوق والأسعار",
      navCompanies: "الموردون",
      navAbout: "عن المنصة",

      login: "تسجيل الدخول",
      register: "إنشاء حساب",
      dashboard: "لوحتي",
      logout: "خروج",

      heroEyebrow: "عالم الأحجار الطبيعية",
      heroTitle: "الحجر الطبيعي.. قيمة تدوم",
      heroText: "اكتشف أنواع الرخام والجرانيت والأحجار الطبيعية، وقارن عروض الموردين في سوق واحد.",
      explore: "اكتشف الكتالوج",
      startSelling: "ابدأ البيع",

      catalogEyebrow: "اكتشف مجموعتنا",
      catalogTitle: "كتالوج الأحجار الطبيعية",
      catalogLead: "تصفح التصنيفات والأنواع، ثم انتقل إلى عروض البيع المتاحة لكل حجر.",
      stoneTypes: "أنواع الأحجار",

      stonesEyebrow: "مكتبة الأحجار",
      stonesTitle: "اكتشف أنواع الأحجار",
      stonesDescription: "تعرّف على أنواع الأحجار الطبيعية ومصادرها وخصائصها.",

      marketEyebrow: "السوق المفتوح",
      marketTitle: "عروض الأحجار والأسعار",
      marketLead: "اختر نوع الحجر لمشاهدة العروض المنشورة من التجار والشركات.",
      allOffers: "كل العروض المتاحة",
      showAll: "عرض الكل",
      clearFilter: "إلغاء التصفية",

      partners: "شركاؤنا",
      companiesTitle: "التجار والشركات والموردون",
      companiesLead: "تظهر بيانات التواصل الخاصة بالمورد بعد تسجيل الدخول وبحسب صلاحيات الحساب.",

      featureBuyersTitle: "للمشترين",
      featureBuyersDescription: "اكتشف الأحجار وقارن العروض وتواصل مع الموردين.",
      featureTradersTitle: "للتجار",
      featureTradersDescription: "اعرض منتجاتك ووصل إلى مشترين جدد.",
      featureCompaniesTitle: "للشركات",
      featureCompaniesDescription: "اعرض خدماتك وأنشطتك ووسّع شبكة أعمالك.",

      supplierTitle: "مجتمع واحد لقطاع الحجر الطبيعي",
      supplierText: "يمكن للتجار والشركات إنشاء حسابات متعددة الأنشطة ونشر عروضهم بعد مراجعتها.",
      joinSuppliers: "انضم كمورد",

      aboutEyebrow: "عن هاجر فيوجن",
      aboutTitle: "WHERE STONE MEETS THE WORLD",
      aboutText: "منصة تجمع عالم الأحجار الطبيعية في مكان واحد؛ كتالوج للاكتشاف وسوق لمقارنة العروض وربط المشترين بالموردين.",
      aboutText2: "نربط المشترين بالتجار والشركات لتسهيل الوصول إلى الأحجار الطبيعية وعروضها.",

      footerDescription: "منصة متخصصة لربط أطراف صناعة الأحجار الطبيعية.",
      quickLinks: "روابط سريعة",
      account: "الحساب",
      rightsReserved: "جميع الحقوق محفوظة.",

      search: "بحث",
      searchPlaceholder: "ابحث عن اسم الحجر...",

      allCategories: "كل التصنيفات",
      allCountries: "كل البلدان",
      stoneCount: "حجر",
      noCategories: "لا توجد تصنيفات متاحة حالياً.",
      noStones: "لا توجد أحجار مطابقة للبحث.",
      noListings: "لا توجد عروض متاحة لهذا الحجر حالياً.",

      loadingCategories: "جاري تحميل التصنيفات...",
      loadingStones: "جاري تحميل أنواع الأحجار...",
      loadingListings: "جاري تحميل العروض...",
      loading: "جاري التحميل...",

      databaseUnavailable: "الاتصال بقاعدة البيانات غير متاح.",
      categoriesError: "تعذر تحميل التصنيفات. حاول تحديث الصفحة.",
      stonesError: "تعذر تحميل أنواع الأحجار.",
      listingsError: "تعذر تحميل العروض حالياً.",

      discoverOffers: "اكتشف الأسعار والعروض",
      offersFor: "عروض",
      naturalStone: "حجر طبيعي",

      priceOnContact: "السعر عند التواصل",
      quantity: "الكمية",
      supplierDetails: "بيانات المورد",
      supplierDataLoading: "جاري تحميل بيانات المورد...",
      supplierUnavailable: "بيانات التواصل غير متاحة حالياً.",
      supplierPermissionNote: "قد يكون المورد لم يستكمل بيانات شركته أو أن صلاحيات القراءة لا تسمح بعرضها.",
      supplierNotFound: "لم يضف المورد بيانات تواصل متاحة.",
      supplierAccessError: "تعذر الوصول إلى بيانات التواصل.",
      supplierAccessPermission: "قد تكون هناك مشكلة في صلاحيات قراءة بيانات الموردين.",
      supplierLocation: "الموقع",
      phone: "الهاتف",
      email: "البريد الإلكتروني",
      supplier: "مورد",

      ownListing: "هذا العرض منشور من حسابك.",

      createAccount: "إنشاء حساب جديد",
      chooseAccount: "اختر نوع الحساب أو أكثر من نوع حسب نشاطك.",
      accountType: "نوع الحساب",
      fullName: "الاسم الكامل",
      phoneNumber: "رقم الهاتف",
      emailAddress: "البريد الإلكتروني",
      password: "كلمة المرور",
      confirmPassword: "تأكيد كلمة المرور",
      createAccountButton: "إنشاء الحساب",
      creatingAccount: "جاري إنشاء الحساب...",
      haveAccount: "لديك حساب بالفعل؟",
      loginButton: "تسجيل الدخول",
      noAccount: "ليس لديك حساب؟",

      chooseAccountWarning: "اختر نوع حساب واحداً على الأقل.",
      completeRequired: "أكمل البيانات المطلوبة.",
      passwordLength: "كلمة المرور يجب ألا تقل عن 8 أحرف.",
      passwordMismatch: "كلمتا المرور غير متطابقتين.",
      accountCreated: "تم إنشاء الحساب",
      confirmEmail: "قد تحتاج إلى تأكيد بريدك الإلكتروني قبل تسجيل الدخول.",
      backToLogin: "العودة لتسجيل الدخول",
      accountCreatedSuccess: "تم إنشاء الحساب بنجاح.",
      registrationError: "تعذر إنشاء الحساب.",

      loginTitle: "تسجيل الدخول",
      enterCredentials: "أدخل البريد الإلكتروني وكلمة المرور.",
      signingIn: "جاري الدخول...",
      loginSuccess: "تم تسجيل الدخول بنجاح.",
      loginError: "بيانات تسجيل الدخول غير صحيحة.",
      logoutSuccess: "تم تسجيل الخروج.",
      logoutError: "تعذر تسجيل الخروج.",

      loginRequired: "سجل الدخول أولاً للمتابعة",
      loginToContact: "سجل الدخول لعرض بيانات المورد",
      loginFirst: "سجل الدخول أولاً.",

      dashboardTitle: "لوحة التحكم",
      currentAccount: "نوع الحساب الحالي:",
      addNewListing: "إضافة عرض جديد",
      refreshListings: "تحديث عروضي",
      myListings: "عروضي",
      loadingMyListings: "جاري تحميل عروضك...",
      noMyListings: "لم تنشر أي عروض حتى الآن.",
      myListingsError: "تعذر تحميل عروضك.",

      statusPending: "قيد المراجعة",
      statusActive: "نشط",
      statusRejected: "مرفوض",
      statusInactive: "غير نشط",
      statusUnknown: "غير محدد",

      addListingTitle: "إضافة عرض جديد",
      listingReviewNote: "سيظهر العرض بعد مراجعته واعتماده.",
      stoneType: "نوع الحجر",
      chooseStone: "اختر الحجر",
      listingTitle: "عنوان العرض",
      listingDescription: "وصف العرض",
      price: "السعر",
      currency: "العملة",
      egp: "جنيه مصري",
      usd: "دولار أمريكي",
      unit: "وحدة البيع",
      squareMeter: "متر مربع",
      linearMeter: "متر طولي",
      piece: "قطعة",
      slab: "لوح",
      ton: "طن",
      availableQuantity: "الكمية المتاحة",
      governorate: "المحافظة",
      finish: "نوع التشطيب",
      finishPlaceholder: "مصقول، مط، مشطوف...",
      dimensions: "الأبعاد",
      dimensionsPlaceholder: "مثال: 60 × 120 سم",
      listingImage: "رابط صورة العرض",
      imagePlaceholder: "https://",
      publishForReview: "نشر العرض للمراجعة",
      submittingListing: "جاري إرسال العرض...",
      chooseStoneAndTitle: "اختر الحجر واكتب عنوان العرض.",
      invalidPrice: "أدخل سعراً صحيحاً.",
      invalidQuantity: "أدخل كمية صحيحة.",
      listingSubmitted: "تم إرسال العرض للمراجعة بنجاح.",
      listingError: "تعذر نشر العرض.",
      traderOnly: "إضافة العروض متاحة لحساب التاجر أو الشركة.",
      waitForStones: "انتظر تحميل أنواع الأحجار أولاً.",

      accountBuyer: "مشتري",
      accountTrader: "تاجر",
      accountCompany: "شركة",
      accountSwitched: "تم التبديل إلى حساب",

      buyerIndividual: "فرد",
      buyerContractor: "مقاول",
      buyerEngineer: "مهندس",
      buyerDesigner: "مصمم داخلي",
      buyerConstruction: "شركة إنشاءات",
      buyerCommercial: "مشتري تجاري",

      traderWholesale: "تاجر جملة",
      traderRetail: "تاجر قطاعي",
      traderImportExport: "استيراد وتصدير",
      traderBroker: "وسيط",
      traderMarble: "تاجر رخام",
      traderGranite: "تاجر جرانيت",
      traderNaturalStone: "تاجر أحجار طبيعية",

      companyFactory: "مصنع",
      companyQuarry: "محجر",
      companyExtraction: "استخراج",
      companyManufacturing: "تصنيع وتقطيع",
      companyFinishing: "تشطيب",
      companyImport: "استيراد",
      companyExport: "تصدير",
      companySupply: "توريد",
      companyDistribution: "توزيع",
      companyContracting: "مقاولات وتركيب",

      close: "إغلاق",
      openMenu: "فتح القائمة",
      closeMenu: "إغلاق القائمة",
      image1: "الصورة 1",
      image2: "الصورة 2",
      image3: "الصورة 3",
      image4: "الصورة 4",
      image5: "الصورة 5"
    },

    en: {
      navHome: "Home",
      navCatalog: "Stone Catalog",
      navMarket: "Marketplace",
      navCompanies: "Suppliers",
      navAbout: "About",

      login: "Login",
      register: "Create Account",
      dashboard: "Dashboard",
      logout: "Logout",

      heroEyebrow: "Natural Stone World",
      heroTitle: "Natural Stone. Lasting Value.",
      heroText: "Discover marble, granite and natural stones, and compare supplier offers in one marketplace.",
      explore: "Explore Catalog",
      startSelling: "Start Selling",

      catalogEyebrow: "Explore Our Collection",
      catalogTitle: "Natural Stone Catalog",
      catalogLead: "Browse categories and stone types, then explore available offers.",
      stoneTypes: "Stone Types",

      stonesEyebrow: "Stone Library",
      stonesTitle: "Explore Stone Types",
      stonesDescription: "Explore natural stone types, origins and characteristics.",

      marketEyebrow: "Open Marketplace",
      marketTitle: "Stone Offers & Prices",
      marketLead: "Choose a stone type to view offers from traders and companies.",
      allOffers: "All Available Offers",
      showAll: "Show All",
      clearFilter: "Clear Filter",

      partners: "Our Partners",
      companiesTitle: "Traders, Companies & Suppliers",
      companiesLead: "Supplier contact details are available after login according to account permissions.",

      featureBuyersTitle: "For Buyers",
      featureBuyersDescription: "Discover stones, compare offers and connect with suppliers.",
      featureTradersTitle: "For Traders",
      featureTradersDescription: "List your products and reach new buyers.",
      featureCompaniesTitle: "For Companies",
      featureCompaniesDescription: "Showcase your services and activities and grow your network.",

      supplierTitle: "One Community for the Natural Stone Industry",
      supplierText: "Traders and companies can create multi-activity accounts and publish offers after review.",
      joinSuppliers: "Join as Supplier",

      aboutEyebrow: "About HAJAR FUSION",
      aboutTitle: "WHERE STONE MEETS THE WORLD",
      aboutText: "A platform bringing the natural stone industry together through discovery, offers and supplier connections.",
      aboutText2: "We connect buyers with traders and companies to make natural stone discovery and sourcing easier.",

      footerDescription: "A platform connecting the natural stone industry.",
      quickLinks: "Quick Links",
      account: "Account",
      rightsReserved: "All rights reserved.",

      search: "Search",
      searchPlaceholder: "Search stone name...",

      allCategories: "All Categories",
      allCountries: "All Countries",
      stoneCount: "stone types",
      noCategories: "No categories are currently available.",
      noStones: "No stones match your search.",
      noListings: "No offers are currently available for this stone.",

      loadingCategories: "Loading categories...",
      loadingStones: "Loading stone types...",
      loadingListings: "Loading listings...",
      loading: "Loading...",

      databaseUnavailable: "Database connection is unavailable.",
      categoriesError: "Could not load categories. Please refresh the page.",
      stonesError: "Could not load stone types.",
      listingsError: "Could not load listings right now.",

      discoverOffers: "Explore Prices & Offers",
      offersFor: "Offers for",
      naturalStone: "Natural Stone",

      priceOnContact: "Price on request",
      quantity: "Quantity",
      supplierDetails: "Supplier Details",
      supplierDataLoading: "Loading supplier details...",
      supplierUnavailable: "Contact details are currently unavailable.",
      supplierPermissionNote: "The supplier may not have completed their business profile, or read permissions may restrict access.",
      supplierNotFound: "The supplier has not provided available contact details.",
      supplierAccessError: "Could not access contact details.",
      supplierAccessPermission: "There may be an issue with supplier profile read permissions.",
      supplierLocation: "Location",
      phone: "Phone",
      email: "Email",
      supplier: "Supplier",

      ownListing: "This listing belongs to your account.",

      createAccount: "Create a New Account",
      chooseAccount: "Choose one or more account types according to your activities.",
      accountType: "Account Type",
      fullName: "Full Name",
      phoneNumber: "Phone Number",
      emailAddress: "Email Address",
      password: "Password",
      confirmPassword: "Confirm Password",
      createAccountButton: "Create Account",
      creatingAccount: "Creating account...",
      haveAccount: "Already have an account?",
      loginButton: "Login",
      noAccount: "Don't have an account?",

      chooseAccountWarning: "Choose at least one account type.",
      completeRequired: "Please complete the required fields.",
      passwordLength: "Password must be at least 8 characters.",
      passwordMismatch: "Passwords do not match.",
      accountCreated: "Account Created",
      confirmEmail: "You may need to confirm your email before logging in.",
      backToLogin: "Back to Login",
      accountCreatedSuccess: "Account created successfully.",
      registrationError: "Could not create your account.",

      loginTitle: "Login",
      enterCredentials: "Enter your email and password.",
      signingIn: "Signing in...",
      loginSuccess: "Logged in successfully.",
      loginError: "Incorrect email or password.",
      logoutSuccess: "Logged out successfully.",
      logoutError: "Could not log out.",

      loginRequired: "Please log in to continue.",
      loginToContact: "Please log in to view supplier details.",
      loginFirst: "Please log in first.",

      dashboardTitle: "Dashboard",
      currentAccount: "Current account:",
      addNewListing: "Add New Listing",
      refreshListings: "Refresh My Listings",
      myListings: "My Listings",
      loadingMyListings: "Loading your listings...",
      noMyListings: "You have not published any listings yet.",
      myListingsError: "Could not load your listings.",

      statusPending: "Pending Review",
      statusActive: "Active",
      statusRejected: "Rejected",
      statusInactive: "Inactive",
      statusUnknown: "Unknown",

      addListingTitle: "Add New Listing",
      listingReviewNote: "Your listing will appear after review and approval.",
      stoneType: "Stone Type",
      chooseStone: "Choose a stone",
      listingTitle: "Listing Title",
      listingDescription: "Listing Description",
      price: "Price",
      currency: "Currency",
      egp: "Egyptian Pound",
      usd: "US Dollar",
      unit: "Selling Unit",
      squareMeter: "Square Meter",
      linearMeter: "Linear Meter",
      piece: "Piece",
      slab: "Slab",
      ton: "Ton",
      availableQuantity: "Available Quantity",
      governorate: "Governorate",
      finish: "Finish",
      finishPlaceholder: "Polished, honed, brushed...",
      dimensions: "Dimensions",
      dimensionsPlaceholder: "Example: 60 × 120 cm",
      listingImage: "Listing Image URL",
      imagePlaceholder: "https://",
      publishForReview: "Submit for Review",
      submittingListing: "Submitting listing...",
      chooseStoneAndTitle: "Choose a stone and enter a listing title.",
      invalidPrice: "Enter a valid price.",
      invalidQuantity: "Enter a valid quantity.",
      listingSubmitted: "Your listing has been submitted for review.",
      listingError: "Could not publish the listing.",
      traderOnly: "Listings are available to trader and company accounts.",
      waitForStones: "Please wait for stone types to load.",

      accountBuyer: "Buyer",
      accountTrader: "Trader",
      accountCompany: "Company",
      accountSwitched: "Switched to",

      buyerIndividual: "Individual",
      buyerContractor: "Contractor",
      buyerEngineer: "Engineer",
      buyerDesigner: "Interior Designer",
      buyerConstruction: "Construction Company",
      buyerCommercial: "Commercial Buyer",

      traderWholesale: "Wholesaler",
      traderRetail: "Retail Trader",
      traderImportExport: "Import & Export",
      traderBroker: "Broker",
      traderMarble: "Marble Trader",
      traderGranite: "Granite Trader",
      traderNaturalStone: "Natural Stone Trader",

      companyFactory: "Factory",
      companyQuarry: "Quarry",
      companyExtraction: "Extraction",
      companyManufacturing: "Manufacturing & Cutting",
      companyFinishing: "Finishing",
      companyImport: "Import",
      companyExport: "Export",
      companySupply: "Supply",
      companyDistribution: "Distribution",
      companyContracting: "Contracting & Installation",

      close: "Close",
      openMenu: "Open Menu",
      closeMenu: "Close Menu",
      image1: "Image 1",
      image2: "Image 2",
      image3: "Image 3",
      image4: "Image 4",
      image5: "Image 5"
    }
  };

  /* =========================================================
     3. HTML TRANSLATION KEY MAPPING
  ========================================================= */

  const HTML_TRANSLATION_KEYS = {
    nav_home: "navHome",
    nav_catalog: "navCatalog",
    nav_marketplace: "navMarket",
    nav_companies: "navCompanies",
    nav_about: "navAbout",

    hero_eyebrow: "heroEyebrow",
    hero_title: "heroTitle",
    hero_description: "heroText",
    explore_stones: "explore",
    start_selling: "startSelling",

    catalog_eyebrow: "catalogEyebrow",
    categories_title: "catalogTitle",
    categories_description: "catalogLead",

    stones_eyebrow: "stonesEyebrow",
    stones_title: "stonesTitle",
    stones_description: "stonesDescription",

    search_placeholder: "searchPlaceholder",
    all_categories: "allCategories",
    all_countries: "allCountries",

    marketplace_eyebrow: "marketEyebrow",
    marketplace_title: "marketTitle",
    marketplace_description: "marketLead",
    clear_filter: "clearFilter",

    companies_eyebrow: "partners",
    companies_title: "companiesTitle",
    companies_description: "companiesLead",

    feature_buyers_title: "featureBuyersTitle",
    feature_buyers_description: "featureBuyersDescription",
    feature_traders_title: "featureTradersTitle",
    feature_traders_description: "featureTradersDescription",
    feature_companies_title: "featureCompaniesTitle",
    feature_companies_description: "featureCompaniesDescription",

    join_as_supplier: "joinSuppliers",

    about_eyebrow: "aboutEyebrow",
    about_title: "aboutTitle",
    about_description: "aboutText",
    about_description_2: "aboutText2",

    footer_description: "footerDescription",
    quick_links: "quickLinks",
    account: "account",
    rights_reserved: "rightsReserved",

    loading: "loading",
    login: "login",
    register: "register",
    dashboard: "dashboard",
    logout: "logout",
    search: "search"
  };

  function getHTMLTranslationKey(key) {
    return HTML_TRANSLATION_KEYS[key] || key;
  }

  function t(key) {
    return translations[currentLanguage]?.[key]
      || translations.ar[key]
      || key;
  }

  /* =========================================================
     4. ACCOUNT TYPES & ACTIVITIES
  ========================================================= */

  const ACCOUNT_LABELS = {
    buyer: "مشتري",
    trader: "تاجر",
    company: "شركة"
  };

  const ACCOUNT_LABEL_KEYS = {
    buyer: "accountBuyer",
    trader: "accountTrader",
    company: "accountCompany"
  };

  const ACCOUNT_ACTIVITIES = {
    buyer: [
      "فرد",
      "مقاول",
      "مهندس",
      "مصمم داخلي",
      "شركة إنشاءات",
      "مشتري تجاري"
    ],

    trader: [
      "تاجر جملة",
      "تاجر قطاعي",
      "استيراد وتصدير",
      "وسيط",
      "تاجر رخام",
      "تاجر جرانيت",
      "تاجر أحجار طبيعية"
    ],

    company: [
      "مصنع",
      "محجر",
      "استخراج",
      "تصنيع وتقطيع",
      "تشطيب",
      "استيراد",
      "تصدير",
      "توريد",
      "توزيع",
      "مقاولات وتركيب"
    ]
  };

  const ACTIVITY_TRANSLATION_KEYS = {
    "فرد": "buyerIndividual",
    "مقاول": "buyerContractor",
    "مهندس": "buyerEngineer",
    "مصمم داخلي": "buyerDesigner",
    "شركة إنشاءات": "buyerConstruction",
    "مشتري تجاري": "buyerCommercial",

    "تاجر جملة": "traderWholesale",
    "تاجر قطاعي": "traderRetail",
    "استيراد وتصدير": "traderImportExport",
    "وسيط": "traderBroker",
    "تاجر رخام": "traderMarble",
    "تاجر جرانيت": "traderGranite",
    "تاجر أحجار طبيعية": "traderNaturalStone",

    "مصنع": "companyFactory",
    "محجر": "companyQuarry",
    "استخراج": "companyExtraction",
    "تصنيع وتقطيع": "companyManufacturing",
    "تشطيب": "companyFinishing",
    "استيراد": "companyImport",
    "تصدير": "companyExport",
    "توريد": "companySupply",
    "توزيع": "companyDistribution",
    "مقاولات وتركيب": "companyContracting"
  };

  function getAccountName(type) {
    return t(ACCOUNT_LABEL_KEYS[type]) || type;
  }

  function getActivityName(activity) {
    return t(ACTIVITY_TRANSLATION_KEYS[activity] || activity);
  }

  /* =========================================================
     5. DATABASE FIELDS
  ========================================================= */

  const LISTING_FIELDS = [
    "id",
    "seller_id",
    "stone_type_id",
    "title",
    "description",
    "price",
    "currency",
    "unit",
    "quantity",
    "governorate",
    "finish",
    "dimensions",
    "image_url",
    "status",
    "created_at"
  ].join(",");

  /* =========================================================
     6. GENERAL HELPERS
  ========================================================= */

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function escapeAttribute(value) {
    return escapeHTML(value);
  }

  function formatPrice(value, currency = "EGP") {
    if (value === null || value === undefined || value === "") {
      return t("priceOnContact");
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
      return escapeHTML(value);
    }

    const locale = currentLanguage === "ar" ? "ar-EG" : "en-US";

    return new Intl.NumberFormat(locale, {
      maximumFractionDigits: 2
    }).format(number) + " " + escapeHTML(currency);
  }

  function getStoneName(stone) {
    if (!stone) return t("naturalStone");

    if (currentLanguage === "en") {
      return stone.name_en || stone.name_ar || "Stone";
    }

    return stone.name_ar || stone.name_en || "حجر";
  }

  function getCountryName(country) {
    if (!country) return "";

    const countries = {
      "مصر": "Egypt",
      "تركيا": "Turkey",
      "إيطاليا": "Italy",
      "إيران": "Iran",
      "الهند": "India",
      "الصين": "China",
      "اليونان": "Greece",
      "إسبانيا": "Spain",
      "البرازيل": "Brazil"
    };

    if (currentLanguage === "en") {
      return countries[country] || country;
    }

    return country;
  }

  function fallbackImage(type = "stone") {
    const images = {
      stone: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80",
      marble: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",
      granite: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80"
    };

    return images[type] || images.stone;
  }

  function showToast(message, type = "info") {
    const toast = $("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.className = `toast show ${type}`;

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3500);
  }

  function setLoading(element, message = t("loading")) {
    if (!element) return;

    element.innerHTML = `
      <div class="loading-state">
        ${escapeHTML(message)}
      </div>
    `;
  }

  function showEmpty(element, message) {
    if (!element) return;

    element.innerHTML = `
      <div class="empty-state">
        ${escapeHTML(message)}
      </div>
    `;
  }

  function showError(element, message) {
    if (!element) return;

    element.innerHTML = `
      <div class="empty-state error-state">
        ${escapeHTML(message)}
      </div>
    `;
  }

  function logError(context, error) {
    console.error(`[HAJAR FUSION] ${context}:`, error);
  }

  function openModal(content) {
    const modal = $("modal");
    const body = $("modalBody");

    if (!modal || !body) return;

    body.innerHTML = content;
    modal.hidden = false;
    modal.classList.add("active");
    document.body.classList.add("modal-open");
  }

  function closeModal() {
    const modal = $("modal");
    if (!modal) return;

    modal.hidden = true;
    modal.classList.remove("active");
    document.body.classList.remove("modal-open");
  }

  function getCheckedValues(name) {
    return Array.from(
      document.querySelectorAll(`input[name="${name}"]:checked`)
    ).map((input) => input.value);
  }

  function getSelectedAccountType() {
    return activeAccountType || userRoles[0] || "buyer";
  }

  function requireLogin(message = t("loginRequired")) {
    if (currentUser) return true;

    showToast(message, "warning");
    showLoginForm();

    return false;
  }

  function getSelectedStoneLabel() {
    return selectedStoneId
      ? `${t("offersFor")} ${selectedStoneName || t("naturalStone")}`
      : t("allOffers");
  }

  /* =========================================================
     7. LANGUAGE ENGINE
  ========================================================= */

  function applyLanguage() {
    const dictionary = translations[currentLanguage];

    document.documentElement.lang = currentLanguage;
    document.documentElement.dir =
      currentLanguage === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const originalKey = element.dataset.i18n;
      const key = getHTMLTranslationKey(originalKey);
      const translation = dictionary[key];

      if (translation) {
        element.textContent = translation;
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      const originalKey = element.dataset.i18nPlaceholder;
      const key = getHTMLTranslationKey(originalKey);
      const translation = dictionary[key];

      if (translation) {
        element.placeholder = translation;
      }
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
      const originalKey = element.dataset.i18nAriaLabel;
      const key = getHTMLTranslationKey(originalKey);
      const translation = dictionary[key];

      if (translation) {
        element.setAttribute("aria-label", translation);
      }
    });

    const languageButton = $("languageBtn");

    if (languageButton) {
      languageButton.textContent =
        currentLanguage === "ar" ? "EN" : "AR";
    }

    const menuButton = $("menuBtn");

    if (menuButton) {
      const isOpen = $("mainNav")?.classList.contains("open");

      menuButton.setAttribute(
        "aria-label",
        isOpen ? t("closeMenu") : t("openMenu")
      );
    }

    populateCategoryFilter();
    updateCountryFilter();

    renderCategories();
    renderStones();
    renderListings(allListings);

    const selectedLabel = $("selectedStoneLabel");

    if (selectedLabel) {
      selectedLabel.textContent = getSelectedStoneLabel();
    }

    updateAccountSwitcherLabels();
  }

  function toggleLanguage() {
    currentLanguage = currentLanguage === "ar" ? "en" : "ar";

    try {
      localStorage.setItem("hf_language", currentLanguage);
    } catch (error) {
      logError("save language preference", error);
    }

    applyLanguage();
  }

  /* =========================================================
     8. CATEGORIES
  ========================================================= */

  async function loadCategories() {
    const container = $("categoriesGrid");

    setLoading(container, t("loadingCategories"));

    if (!db) {
      showError(container, t("databaseUnavailable"));
      return;
    }

    try {
      const { data, error } = await db
        .from("hf_categories")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (error) throw error;

      allCategories = data || [];

      renderCategories();
      populateCategoryFilter();

    } catch (error) {
      logError("loadCategories", error);
      showError(container, t("categoriesError"));
    }
  }

  function renderCategories() {
    const container = $("categoriesGrid");
    if (!container) return;

    if (!allCategories.length) {
      showEmpty(container, t("noCategories"));
      return;
    }

    container.innerHTML = allCategories.map((category) => {
      const name = currentLanguage === "en"
        ? category.name_en || category.name_ar
        : category.name_ar || category.name_en;

      const image = category.image_url || fallbackImage("stone");

      return `
        <button
          type="button"
          class="category-card"
          data-category-id="${escapeAttribute(category.id)}"
        >
          <img
            src="${escapeAttribute(image)}"
            alt="${escapeAttribute(name)}"
            loading="lazy"
            onerror="this.onerror=null;this.src='${fallbackImage("stone")}'"
          >
          <span>${escapeHTML(name)}</span>
        </button>
      `;
    }).join("");
  }

  function populateCategoryFilter() {
    const select = $("categoryFilter");
    if (!select) return;

    const previousValue = select.value;

    select.innerHTML = `
      <option value="">${escapeHTML(t("allCategories"))}</option>
      ${allCategories.map((category) => {
        const name = currentLanguage === "en"
          ? category.name_en || category.name_ar
          : category.name_ar || category.name_en;

        return `
          <option value="${escapeAttribute(category.id)}">
            ${escapeHTML(name)}
          </option>
        `;
      }).join("")}
    `;

    if (previousValue) {
      select.value = previousValue;
    }
  }

  /* =========================================================
     9. STONE TYPES
  ========================================================= */

  async function loadStones() {
    const container = $("stonesGrid");

    setLoading(container, t("loadingStones"));

    if (!db) {
      showError(container, t("databaseUnavailable"));
      return;
    }

    try {
      const { data, error } = await db
        .from("hf_stone_types")
        .select("*")
        .eq("is_active", true)
        .order("name_ar", { ascending: true });

      if (error) throw error;

      allStones = data || [];

      updateCountryFilter();
      renderStones();

    } catch (error) {
      logError("loadStones", error);
      showError(container, t("stonesError"));
    }
  }

  function updateCountryFilter() {
    const select = $("countryFilter");
    if (!select) return;

    const previousValue = select.value;

    const countries = [
      ...new Set(
        allStones
          .map((stone) => stone.origin_country)
          .filter(Boolean)
      )
    ].sort();

    select.innerHTML = `
      <option value="">${escapeHTML(t("allCountries"))}</option>
      ${countries.map((country) => `
        <option value="${escapeAttribute(country)}">
          ${escapeHTML(getCountryName(country))}
        </option>
      `).join("")}
    `;

    if (countries.includes(previousValue)) {
      select.value = previousValue;
    }
  }

  function getFilteredStones() {
    const search = ($("searchInput")?.value || "").trim().toLowerCase();
    const category = $("categoryFilter")?.value || "";
    const country = $("countryFilter")?.value || "";

    return allStones.filter((stone) => {
      const nameAr = (stone.name_ar || "").toLowerCase();
      const nameEn = (stone.name_en || "").toLowerCase();

      const matchesSearch =
        !search ||
        nameAr.includes(search) ||
        nameEn.includes(search);

      const matchesCategory =
        !category || String(stone.category_id) === String(category);

      const matchesCountry =
        !country || stone.origin_country === country;

      return matchesSearch && matchesCategory && matchesCountry;
    });
  }

  function renderStones() {
    const container = $("stonesGrid");
    if (!container) return;

    const stones = getFilteredStones();

    const count = $("stoneCount");

    if (count) {
      count.textContent = `${stones.length} ${t("stoneCount")}`;
    }

    if (!stones.length) {
      showEmpty(container, t("noStones"));
      return;
    }

    container.innerHTML = stones.map((stone) => {
      const name = getStoneName(stone);
      const image = stone.image_url || fallbackImage("stone");

      return `
        <article class="stone-card">
          <img
            src="${escapeAttribute(image)}"
            alt="${escapeAttribute(name)}"
            loading="lazy"
            onerror="this.onerror=null;this.src='${fallbackImage("stone")}'"
          >

          <div class="stone-card-content stone-info">
            <h3>${escapeHTML(name)}</h3>

            ${
              stone.origin_country
                ? `<p class="muted">${escapeHTML(getCountryName(stone.origin_country))}</p>`
                : ""
            }

            <button
              type="button"
              class="btn btn-primary stone-offers-btn"
              data-stone-id="${escapeAttribute(stone.id)}"
            >
              ${escapeHTML(t("discoverOffers"))}
            </button>
          </div>
        </article>
      `;
    }).join("");
  }

  function showStoneListings(stoneId) {
    selectedStoneId = stoneId;

    const stone = allStones.find(
      (item) => String(item.id) === String(stoneId)
    );

    selectedStoneName = stone ? getStoneName(stone) : "";

    const label = $("selectedStoneLabel");

    if (label) {
      label.textContent = getSelectedStoneLabel();
    }

    loadListings(stoneId);

    $("marketplace")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  /* =========================================================
     10. MARKETPLACE
  ========================================================= */

  async function loadListings(stoneId = null) {
    const container = $("listingsGrid");

    setLoading(container, t("loadingListings"));

    if (!db) {
      showError(container, t("databaseUnavailable"));
      return;
    }

    try {
      let query = db
        .from("hf_listings")
        .select(LISTING_FIELDS)
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (stoneId) {
        query = query.eq("stone_type_id", stoneId);
      }

      const { data, error } = await query;

      if (error) throw error;

      allListings = data || [];

      renderListings(allListings);

    } catch (error) {
      logError("loadListings", error);
      showError(container, t("listingsError"));
    }
  }

  async function renderListings(listings) {
    const container = $("listingsGrid");
    if (!container) return;

    if (!listings || !listings.length) {
      showEmpty(container, t("noListings"));
      return;
    }

    const stoneIds = [
      ...new Set(
        listings
          .map((listing) => listing.stone_type_id)
          .filter(Boolean)
      )
    ];

    let stoneMap = {};

    if (db && stoneIds.length) {
      try {
        const { data, error } = await db
          .from("hf_stone_types")
          .select("id,name_ar,name_en")
          .in("id", stoneIds);

        if (!error && data) {
          stoneMap = Object.fromEntries(
            data.map((stone) => [stone.id, getStoneName(stone)])
          );
        }
      } catch (error) {
        logError("renderListings stone names", error);
      }
    }

    container.innerHTML = listings.map((listing) => {
      const image = listing.image_url || fallbackImage("marble");
      const stoneName = stoneMap[listing.stone_type_id] || t("naturalStone");
      const unit = listing.unit || (currentLanguage === "ar" ? "متر" : "Meter");
      const currency = listing.currency || "EGP";

      return `
        <article class="listing-card">
          <img
            src="${escapeAttribute(image)}"
            alt="${escapeAttribute(listing.title || stoneName)}"
            loading="lazy"
            onerror="this.onerror=null;this.src='${fallbackImage("marble")}'"
          >

          <div class="listing-card-content listing-info">
            <span class="eyebrow">${escapeHTML(stoneName)}</span>

            <h3>${escapeHTML(listing.title || stoneName)}</h3>

            ${
              listing.description
                ? `<p>${escapeHTML(listing.description)}</p>`
                : ""
            }

            <strong class="listing-price price">
              ${formatPrice(listing.price, currency)}
              ${listing.price !== null && listing.price !== "" ? `<small>/ ${escapeHTML(unit)}</small>` : ""}
            </strong>

            <div class="listing-details listing-meta">
              ${
                listing.governorate
                  ? `<span>${escapeHTML(listing.governorate)}</span>`
                  : ""
              }

              ${
                listing.finish
                  ? `<span>${escapeHTML(listing.finish)}</span>`
                  : ""
              }

              ${
                listing.quantity !== null && listing.quantity !== ""
                  ? `<span>${escapeHTML(t("quantity"))}: ${escapeHTML(listing.quantity)}</span>`
                  : ""
              }
            </div>

            <button
              type="button"
              class="btn btn-primary contact-supplier-btn"
              data-seller-id="${escapeAttribute(listing.seller_id)}"
            >
              ${escapeHTML(t("supplierDetails"))}
            </button>
          </div>
        </article>
      `;
    }).join("");
  }

  /* =========================================================
     11. SUPPLIER CONTACT
  ========================================================= */

  async function showSupplierContact(sellerId) {
    if (!requireLogin(t("loginToContact"))) return;

    if (!sellerId) {
      showToast(t("supplierUnavailable"), "warning");
      return;
    }

    if (sellerId === currentUser.id) {
      showToast(t("ownListing"), "info");
      return;
    }

    openModal(`
      <div class="form-container">
        <h2 id="modalTitle">${escapeHTML(t("supplierDetails"))}</h2>
        <p>${escapeHTML(t("supplierDataLoading"))}</p>
      </div>
    `);

    try {
      const { data, error } = await db
        .from("hf_business_profiles")
        .select("*")
        .eq("user_id", sellerId)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        openModal(`
          <div class="form-container">
            <h2 id="modalTitle">${escapeHTML(t("supplierDetails"))}</h2>
            <p>${escapeHTML(t("supplierUnavailable"))}</p>
            <p class="muted">${escapeHTML(t("supplierPermissionNote"))}</p>
          </div>
        `);
        return;
      }

      const businessName =
        data.business_name || data.company_name || t("supplier");

      const phone = data.phone || data.mobile || "";
      const email = data.email || "";
      const city = data.city || "";
      const governorate = data.governorate || "";
      const description = data.description || "";

      const cleanPhone = String(phone).replace(/[^\d+]/g, "");
      const whatsappPhone = String(phone).replace(/\D/g, "");

      openModal(`
        <div class="form-container">
          <h2 id="modalTitle">${escapeHTML(businessName)}</h2>

          ${
            data.business_type
              ? `<p>${escapeHTML(data.business_type)}</p>`
              : ""
          }

          ${
            description
              ? `<p>${escapeHTML(description)}</p>`
              : ""
          }

          ${
            city || governorate
              ? `<p>${escapeHTML(t("supplierLocation"))}: ${escapeHTML([city, governorate].filter(Boolean).join(" - "))}</p>`
              : ""
          }

          ${
            phone
              ? `<p>${escapeHTML(t("phone"))}: <a href="tel:${escapeAttribute(cleanPhone)}">${escapeHTML(phone)}</a></p>`
              : ""
          }

          ${
            email
              ? `<p>${escapeHTML(t("email"))}: <a href="mailto:${escapeAttribute(email)}">${escapeHTML(email)}</a></p>`
              : ""
          }

          ${
            whatsappPhone
              ? `<a class="btn btn-primary whatsapp-contact" href="https://wa.me/${escapeAttribute(whatsappPhone)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`
              : ""
          }

          ${
            !phone && !email
              ? `<p class="muted">${escapeHTML(t("supplierNotFound"))}</p>`
              : ""
          }
        </div>
      `);

    } catch (error) {
      logError("showSupplierContact", error);

      openModal(`
        <div class="form-container">
          <h2 id="modalTitle">${escapeHTML(t("supplierDetails"))}</h2>
          <p>${escapeHTML(t("supplierAccessError"))}</p>
          <p class="muted">${escapeHTML(t("supplierAccessPermission"))}</p>
        </div>
      `);
    }
  }

  /* =========================================================
     12. REGISTRATION
  ========================================================= */

  function showRegisterForm() {
    const activitySections = Object.entries(ACCOUNT_ACTIVITIES)
      .map(([type, activities]) => `
        <div class="activity-group" data-activity-group="${type}" hidden>
          <h4>${escapeHTML(getAccountName(type))}</h4>

          <div class="activity-options">
            ${activities.map((activity) => `
              <label class="checkbox-option">
                <input
                  type="checkbox"
                  name="activities"
                  value="${escapeAttribute(activity)}"
                  data-parent-type="${type}"
                >
                <span>${escapeHTML(getActivityName(activity))}</span>
              </label>
            `).join("")}
          </div>
        </div>
      `).join("");

    openModal(`
      <div class="form-container">
        <h2 id="modalTitle">${escapeHTML(t("createAccount"))}</h2>
        <p>${escapeHTML(t("chooseAccount"))}</p>

        <form id="registerForm">

          <div class="form-group">
            <label>${escapeHTML(t("accountType"))}</label>

            <div class="account-type-options">
              ${Object.entries(ACCOUNT_LABELS).map(([type]) => `
                <label class="checkbox-option">
                  <input
                    type="checkbox"
                    name="accountTypes"
                    value="${type}"
                    class="account-type-checkbox"
                  >
                  <span>${escapeHTML(getAccountName(type))}</span>
                </label>
              `).join("")}
            </div>
          </div>

          <div id="registrationActivities">
            ${activitySections}
          </div>

          <div class="form-group">
            <label for="registerName">${escapeHTML(t("fullName"))}</label>
            <input id="registerName" type="text" required maxlength="120" autocomplete="name">
          </div>

          <div class="form-group">
            <label for="registerPhone">${escapeHTML(t("phoneNumber"))}</label>
            <input id="registerPhone" type="tel" maxlength="30" autocomplete="tel">
          </div>

          <div class="form-group">
            <label for="registerEmail">${escapeHTML(t("emailAddress"))}</label>
            <input id="registerEmail" type="email" required autocomplete="email">
          </div>

          <div class="form-group">
            <label for="registerPassword">${escapeHTML(t("password"))}</label>
            <input
              id="registerPassword"
              type="password"
              required
              minlength="8"
              autocomplete="new-password"
            >
          </div>

          <div class="form-group">
            <label for="registerPasswordConfirm">${escapeHTML(t("confirmPassword"))}</label>
            <input
              id="registerPasswordConfirm"
              type="password"
              required
              minlength="8"
              autocomplete="new-password"
            >
          </div>

          <button class="btn btn-primary" type="submit">
            ${escapeHTML(t("createAccountButton"))}
          </button>

          <p class="form-switch">
            ${escapeHTML(t("haveAccount"))}
            <button type="button" class="text-button" id="switchToLogin">
              ${escapeHTML(t("loginButton"))}
            </button>
          </p>
        </form>
      </div>
    `);

    updateRegistrationActivities();
  }

  function updateRegistrationActivities() {
    const selectedTypes = getCheckedValues("accountTypes");

    document.querySelectorAll("[data-activity-group]").forEach((group) => {
      const type = group.dataset.activityGroup;
      const isActive = selectedTypes.includes(type);

      group.hidden = !isActive;

      group.querySelectorAll("input").forEach((input) => {
        input.disabled = !isActive;

        if (!isActive) {
          input.checked = false;
        }
      });
    });
  }

  async function handleRegister(event) {
    event.preventDefault();

    if (!db) {
      showToast(t("databaseUnavailable"), "error");
      return;
    }

    const accountTypes = getCheckedValues("accountTypes");
    const activities = getCheckedValues("activities");

    const fullName = $("registerName")?.value.trim();
    const phone = $("registerPhone")?.value.trim();
    const email = $("registerEmail")?.value.trim();
    const password = $("registerPassword")?.value;
    const confirmPassword = $("registerPasswordConfirm")?.value;

    if (!accountTypes.length) {
      showToast(t("chooseAccountWarning"), "warning");
      return;
    }

    if (!fullName || !email || !password) {
      showToast(t("completeRequired"), "warning");
      return;
    }

    if (password.length < 8) {
      showToast(t("passwordLength"), "warning");
      return;
    }

    if (password !== confirmPassword) {
      showToast(t("passwordMismatch"), "warning");
      return;
    }

    const submitButton = event.submitter;

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = t("creatingAccount");
    }

    try {
      const { data, error } = await db.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone,
            account_types: accountTypes,
            activities
          }
        }
      });

      if (error) throw error;

      if (data.user && !data.session) {
        openModal(`
          <div class="form-container">
            <h2 id="modalTitle">${escapeHTML(t("accountCreated"))}</h2>
            <p>${escapeHTML(t("confirmEmail"))}</p>
            <button class="btn btn-primary" id="backToLogin" type="button">
              ${escapeHTML(t("backToLogin"))}
            </button>
          </div>
        `);

        return;
      }

      showToast(t("accountCreatedSuccess"), "success");
      closeModal();

    } catch (error) {
      logError("handleRegister", error);
      showToast(error.message || t("registrationError"), "error");

    } finally {
      if (submitButton && submitButton.isConnected) {
        submitButton.disabled = false;
        submitButton.textContent = t("createAccountButton");
      }
    }
  }

  /* =========================================================
     13. LOGIN / LOGOUT
  ========================================================= */

  function showLoginForm() {
    openModal(`
      <div class="form-container">
        <h2 id="modalTitle">${escapeHTML(t("loginTitle"))}</h2>

        <form id="loginForm">
          <div class="form-group">
            <label for="loginEmail">${escapeHTML(t("emailAddress"))}</label>
            <input
              id="loginEmail"
              type="email"
              required
              autocomplete="email"
            >
          </div>

          <div class="form-group">
            <label for="loginPassword">${escapeHTML(t("password"))}</label>
            <input
              id="loginPassword"
              type="password"
              required
              autocomplete="current-password"
            >
          </div>

          <button class="btn btn-primary" type="submit">
            ${escapeHTML(t("loginButton"))}
          </button>

          <p class="form-switch">
            ${escapeHTML(t("noAccount"))}
            <button type="button" class="text-button" id="switchToRegister">
              ${escapeHTML(t("register"))}
            </button>
          </p>
        </form>
      </div>
    `);
  }

  async function handleLogin(event) {
    event.preventDefault();

    if (!db) {
      showToast(t("databaseUnavailable"), "error");
      return;
    }

    const email = $("loginEmail")?.value.trim();
    const password = $("loginPassword")?.value;

    if (!email || !password) {
      showToast(t("enterCredentials"), "warning");
      return;
    }

    const submitButton = event.submitter;

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = t("signingIn");
    }

    try {
      const { error } = await db.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      closeModal();
      showToast(t("loginSuccess"), "success");

    } catch (error) {
      logError("handleLogin", error);
      showToast(error.message || t("loginError"), "error");

    } finally {
      if (submitButton && submitButton.isConnected) {
        submitButton.disabled = false;
        submitButton.textContent = t("loginButton");
      }
    }
  }

  async function logout() {
    if (!db) return;

    try {
      const { error } = await db.auth.signOut();

      if (error) throw error;

      closeModal();
      showToast(t("logoutSuccess"), "success");

    } catch (error) {
      logError("logout", error);
      showToast(t("logoutError"), "error");
    }
  }

  /* =========================================================
     14. AUTH STATE
  ========================================================= */

  async function initializeAuth() {
    if (!db) return;

    try {
      const { data, error } = await db.auth.getSession();

      if (error) throw error;

      currentSession = data.session;
      currentUser = data.session?.user || null;

      await updateAccountUI();

      authInitialized = true;

    } catch (error) {
      logError("initializeAuth", error);
      await updateAccountUI();
    }
  }

  async function loadUserRoles() {
    if (!currentUser) {
      userRoles = [];
      activeAccountType = null;
      return;
    }

    let databaseRoles = [];

    try {
      const { data, error } = await db
        .from("hf_account_activities")
        .select("account_type")
        .eq("user_id", currentUser.id);

      if (error) throw error;

      databaseRoles = [
        ...new Set(
          (data || [])
            .map((row) => row.account_type)
            .filter((type) => ACCOUNT_LABELS[type])
        )
      ];

    } catch (error) {
      logError("loadUserRoles", error);
    }

    const metadata = currentUser.user_metadata || {};
    const metadataRoles = Array.isArray(metadata.account_types)
      ? metadata.account_types.filter((type) => ACCOUNT_LABELS[type])
      : [];

    /*
     * Prefer roles stored in the database.
     * If no database roles are available, use registration metadata.
     */
    userRoles = databaseRoles.length
      ? databaseRoles
      : metadataRoles;

    if (!userRoles.length) {
      userRoles = ["buyer"];
    }

    if (!activeAccountType || !userRoles.includes(activeAccountType)) {
      activeAccountType = userRoles[0];
    }
  }

  function updateAccountSwitcherLabels() {
    const switcher = $("accountSwitcher");
    if (!switcher || !currentUser) return;

    const selectedValue = activeAccountType;

    switcher.innerHTML = userRoles.map((role) => `
      <option value="${escapeAttribute(role)}">
        ${escapeHTML(getAccountName(role))}
      </option>
    `).join("");

    switcher.value = selectedValue || userRoles[0];
  }

  async function updateAccountUI() {
    const loginButton = $("loginBtn");
    const registerButton = $("registerBtn");
    const dashboardButton = $("dashboardBtn");
    const logoutButton = $("logoutBtn");
    const switcher = $("accountSwitcher");

    if (!currentUser) {
      if (loginButton) loginButton.hidden = false;
      if (registerButton) registerButton.hidden = false;
      if (dashboardButton) dashboardButton.hidden = true;
      if (logoutButton) logoutButton.hidden = true;
      if (switcher) switcher.hidden = true;

      userRoles = [];
      activeAccountType = null;

      return;
    }

    await loadUserRoles();

    if (loginButton) loginButton.hidden = true;
    if (registerButton) registerButton.hidden = true;
    if (dashboardButton) dashboardButton.hidden = false;
    if (logoutButton) logoutButton.hidden = false;

    if (switcher) {
      switcher.hidden = userRoles.length < 2;
      updateAccountSwitcherLabels();
    }
  }

  function switchAccount(type) {
    if (!userRoles.includes(type)) return;

    activeAccountType = type;

    showToast(
      `${t("accountSwitched")} ${getAccountName(type)}.`,
      "success"
    );

    if ($("accountSwitcher")) {
      $("accountSwitcher").value = type;
    }

    if ($("dashboardBtn") && !$("dashboardBtn").hidden) {
      showDashboard();
    }
  }

  /* =========================================================
     15. DASHBOARD
  ========================================================= */

  async function showDashboard() {
    if (!requireLogin()) return;

    const role = getSelectedAccountType();

    openModal(`
      <div class="dashboard-container">
        <h2 id="modalTitle">${escapeHTML(t("dashboardTitle"))}</h2>

        <p class="muted">
          ${escapeHTML(t("currentAccount"))}
          ${escapeHTML(getAccountName(role))}
        </p>

        <div class="dashboard-actions">
          ${
            role === "trader" || role === "company"
              ? `
                <button class="btn btn-primary" id="addListingBtn" type="button">
                  ${escapeHTML(t("addNewListing"))}
                </button>
              `
              : ""
          }

          <button class="btn btn-outline" id="refreshMyListings" type="button">
            ${escapeHTML(t("refreshListings"))}
          </button>
        </div>

        <div id="myListingsContainer">
          <div class="loading-state">${escapeHTML(t("loadingMyListings"))}</div>
        </div>
      </div>
    `);

    loadMyListings();
  }

  async function loadMyListings() {
    const container = $("myListingsContainer");
    if (!container || !currentUser) return;

    setLoading(container, t("loadingMyListings"));

    try {
      const { data, error } = await db
        .from("hf_listings")
        .select(LISTING_FIELDS)
        .eq("seller_id", currentUser.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (!data || !data.length) {
        showEmpty(container, t("noMyListings"));
        return;
      }

      container.innerHTML = `
        <h3>${escapeHTML(t("myListings"))}</h3>

        <div class="my-listings">
          ${data.map((listing) => `
            <article class="my-listing-item">
              <div>
                <strong>${escapeHTML(listing.title || t("naturalStone"))}</strong>
                <p>${formatPrice(listing.price, listing.currency || "EGP")}</p>
              </div>

              <span class="listing-status status-${escapeAttribute(listing.status)}">
                ${escapeHTML(getStatusLabel(listing.status))}
              </span>
            </article>
          `).join("")}
        </div>
      `;

    } catch (error) {
      logError("loadMyListings", error);
      showError(container, t("myListingsError"));
    }
  }

  function getStatusLabel(status) {
    const keys = {
      pending: "statusPending",
      active: "statusActive",
      rejected: "statusRejected",
      inactive: "statusInactive"
    };

    return keys[status] ? t(keys[status]) : t("statusUnknown");
  }

  /* =========================================================
     16. ADD LISTING
  ========================================================= */

  function showAddListingForm() {
    if (!requireLogin()) return;

    const role = getSelectedAccountType();

    if (!["trader", "company"].includes(role)) {
      showToast(t("traderOnly"), "warning");
      return;
    }

    if (!allStones.length) {
      showToast(t("waitForStones"), "warning");
      return;
    }

    openModal(`
      <div class="form-container">
        <h2 id="modalTitle">${escapeHTML(t("addListingTitle"))}</h2>
        <p>${escapeHTML(t("listingReviewNote"))}</p>

        <form id="addListingForm">

          <div class="form-group">
            <label for="listingStone">${escapeHTML(t("stoneType"))}</label>
            <select id="listingStone" required>
              <option value="">${escapeHTML(t("chooseStone"))}</option>

              ${allStones.map((stone) => `
                <option value="${escapeAttribute(stone.id)}">
                  ${escapeHTML(getStoneName(stone))}
                </option>
              `).join("")}
            </select>
          </div>

          <div class="form-group">
            <label for="listingTitle">${escapeHTML(t("listingTitle"))}</label>
            <input id="listingTitle" type="text" required maxlength="160">
          </div>

          <div class="form-group">
            <label for="listingDescription">${escapeHTML(t("listingDescription"))}</label>
            <textarea id="listingDescription" rows="3"></textarea>
          </div>

          <div class="form-group">
            <label for="listingPrice">${escapeHTML(t("price"))}</label>
            <input id="listingPrice" type="number" min="0" step="0.01">
          </div>

          <div class="form-group">
            <label for="listingCurrency">${escapeHTML(t("currency"))}</label>
            <select id="listingCurrency">
              <option value="EGP">${escapeHTML(t("egp"))}</option>
              <option value="USD">${escapeHTML(t("usd"))}</option>
            </select>
          </div>

          <div class="form-group">
            <label for="listingUnit">${escapeHTML(t("unit"))}</label>
            <select id="listingUnit">
              <option value="متر مربع">${escapeHTML(t("squareMeter"))}</option>
              <option value="متر طولي">${escapeHTML(t("linearMeter"))}</option>
              <option value="قطعة">${escapeHTML(t("piece"))}</option>
              <option value="لوح">${escapeHTML(t("slab"))}</option>
              <option value="طن">${escapeHTML(t("ton"))}</option>
            </select>
          </div>

          <div class="form-group">
            <label for="listingQuantity">${escapeHTML(t("availableQuantity"))}</label>
            <input id="listingQuantity" type="number" min="0" step="0.01">
          </div>

          <div class="form-group">
            <label for="listingGovernorate">${escapeHTML(t("governorate"))}</label>
            <input id="listingGovernorate" type="text">
          </div>

          <div class="form-group">
            <label for="listingFinish">${escapeHTML(t("finish"))}</label>
            <input
              id="listingFinish"
              type="text"
              placeholder="${escapeAttribute(t("finishPlaceholder"))}"
            >
          </div>

          <div class="form-group">
            <label for="listingDimensions">${escapeHTML(t("dimensions"))}</label>
            <input
              id="listingDimensions"
              type="text"
              placeholder="${escapeAttribute(t("dimensionsPlaceholder"))}"
            >
          </div>

          <div class="form-group">
            <label for="listingImage">${escapeHTML(t("listingImage"))}</label>
            <input
              id="listingImage"
              type="url"
              placeholder="${escapeAttribute(t("imagePlaceholder"))}"
            >
          </div>

          <button class="btn btn-primary" type="submit">
            ${escapeHTML(t("publishForReview"))}
          </button>

        </form>
      </div>
    `);
  }

  async function handleAddListing(event) {
    event.preventDefault();

    if (!currentUser) {
      showToast(t("loginFirst"), "warning");
      return;
    }

    const role = getSelectedAccountType();

    if (!["trader", "company"].includes(role)) {
      showToast(t("traderOnly"), "warning");
      return;
    }

    const stoneTypeId = $("listingStone")?.value;
    const title = $("listingTitle")?.value.trim();

    if (!stoneTypeId || !title) {
      showToast(t("chooseStoneAndTitle"), "warning");
      return;
    }

    const priceValue = $("listingPrice")?.value;
    const quantityValue = $("listingQuantity")?.value;

    const price = priceValue === "" ? null : Number(priceValue);
    const quantity = quantityValue === "" ? null : Number(quantityValue);

    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      showToast(t("invalidPrice"), "warning");
      return;
    }

    if (quantity !== null && (!Number.isFinite(quantity) || quantity < 0)) {
      showToast(t("invalidQuantity"), "warning");
      return;
    }

    const submitButton = event.submitter;

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = t("submittingListing");
    }

    const listing = {
      seller_id: currentUser.id,
      stone_type_id: stoneTypeId,
      title,
      description: $("listingDescription")?.value.trim() || null,
      price,
      currency: $("listingCurrency")?.value || "EGP",
      unit: $("listingUnit")?.value || "متر مربع",
      quantity,
      governorate: $("listingGovernorate")?.value.trim() || null,
      finish: $("listingFinish")?.value.trim() || null,
      dimensions: $("listingDimensions")?.value.trim() || null,
      image_url: $("listingImage")?.value.trim() || null,
      status: "pending"
    };

    try {
      const { error } = await db
        .from("hf_listings")
        .insert(listing);

      if (error) throw error;

      showToast(t("listingSubmitted"), "success");

      await showDashboard();

    } catch (error) {
      logError("handleAddListing", error);
      showToast(error.message || t("listingError"), "error");

    } finally {
      if (submitButton && submitButton.isConnected) {
        submitButton.disabled = false;
        submitButton.textContent = t("publishForReview");
      }
    }
  }

  /* =========================================================
     17. EVENT HANDLING
  ========================================================= */

  function safeListen(id, eventName, callback) {
    const element = $(id);

    if (!element) {
      console.warn(`[HAJAR FUSION] Element #${id} not found.`);
      return;
    }

    element.addEventListener(eventName, callback);
  }

  function closeMobileMenu() {
    const nav = $("mainNav");
    const button = $("menuBtn");

    if (!nav) return;

    nav.classList.remove("open");

    button?.setAttribute("aria-expanded", "false");
    button?.setAttribute("aria-label", t("openMenu"));
  }

  function initializeEvents() {
    safeListen("loginBtn", "click", showLoginForm);
    safeListen("registerBtn", "click", showRegisterForm);

    safeListen("footerLoginBtn", "click", showLoginForm);
    safeListen("footerRegisterBtn", "click", showRegisterForm);

    safeListen("dashboardBtn", "click", showDashboard);
    safeListen("logoutBtn", "click", logout);
    safeListen("languageBtn", "click", toggleLanguage);

    safeListen("sellBtn", "click", () => {
      if (!currentUser) {
        showLoginForm();
        return;
      }

      showDashboard();
    });

    safeListen("supplierRegisterBtn", "click", showRegisterForm);
    safeListen("closeModal", "click", closeModal);

    safeListen("menuBtn", "click", () => {
      const nav = $("mainNav");
      const button = $("menuBtn");

      if (!nav) return;

      nav.classList.toggle("open");

      const isOpen = nav.classList.contains("open");

      button?.setAttribute("aria-expanded", isOpen ? "true" : "false");
      button?.setAttribute(
        "aria-label",
        isOpen ? t("closeMenu") : t("openMenu")
      );
    });

    safeListen("searchBtn", "click", renderStones);
    safeListen("searchInput", "input", renderStones);
    safeListen("categoryFilter", "change", renderStones);
    safeListen("countryFilter", "change", renderStones);

    safeListen("clearStoneFilter", "click", () => {
      selectedStoneId = null;
      selectedStoneName = "";

      const label = $("selectedStoneLabel");

      if (label) {
        label.textContent = t("allOffers");
      }

      loadListings();
    });

    safeListen("accountSwitcher", "change", (event) => {
      switchAccount(event.target.value);
    });

    document.addEventListener("click", (event) => {
      const categoryButton = event.target.closest("[data-category-id]");

      if (categoryButton) {
        const categoryId = categoryButton.dataset.categoryId;
        const filter = $("categoryFilter");

        if (filter) {
          filter.value = categoryId;
          renderStones();

          $("stonesGrid")?.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        }

        return;
      }

      const stoneButton = event.target.closest(".stone-offers-btn");

      if (stoneButton) {
        showStoneListings(stoneButton.dataset.stoneId);
        return;
      }

      const contactButton = event.target.closest(".contact-supplier-btn");

      if (contactButton) {
        showSupplierContact(contactButton.dataset.sellerId);
        return;
      }

      const navLink = event.target.closest("#mainNav a");

      if (navLink) {
        closeMobileMenu();
      }
    });

    document.addEventListener("submit", (event) => {
      switch (event.target.id) {
        case "registerForm":
          handleRegister(event);
          break;

        case "loginForm":
          handleLogin(event);
          break;

        case "addListingForm":
          handleAddListing(event);
          break;
      }
    });

    document.addEventListener("change", (event) => {
      if (event.target.matches(".account-type-checkbox")) {
        updateRegistrationActivities();
      }
    });

    document.addEventListener("click", (event) => {
      if (event.target.closest("#switchToLogin")) {
        showLoginForm();
      }

      if (event.target.closest("#switchToRegister")) {
        showRegisterForm();
      }

      if (event.target.closest("#backToLogin")) {
        showLoginForm();
      }

      if (event.target.closest("#addListingBtn")) {
        showAddListingForm();
      }

      if (event.target.closest("#refreshMyListings")) {
        loadMyListings();
      }
    });

    safeListen("modal", "click", (event) => {
      if (event.target.id === "modal") {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeModal();
        closeMobileMenu();
      }
    });
  }

  /* =========================================================
     18. HERO SLIDESHOW
  ========================================================= */

  function initializeSlideshow() {
    const slides = Array.from(
      document.querySelectorAll(".hero-slide")
    );

    const dots = Array.from(
      document.querySelectorAll(".hero-dot")
    );

    if (slides.length < 2) return;

    let activeIndex = Math.max(
      0,
      slides.findIndex((slide) => slide.classList.contains("active"))
    );

    function showSlide(index) {
      activeIndex = (index + slides.length) % slides.length;

      slides.forEach((slide, i) => {
        slide.classList.toggle("active", i === activeIndex);
      });

      dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === activeIndex);
      });
    }

    dots.forEach((dot, index) => {
      dot.addEventListener("click", () => showSlide(index));
    });

    showSlide(activeIndex);

    setInterval(() => {
      showSlide(activeIndex + 1);
    }, 5500);
  }

  /* =========================================================
     19. AUTH LISTENER
  ========================================================= */

  function registerAuthListener() {
    if (!db || authListenerRegistered) return;

    authListenerRegistered = true;

    db.auth.onAuthStateChange((event, session) => {
      currentSession = session;
      currentUser = session?.user || null;

      /*
       * Avoid awaiting Supabase operations inside the auth callback.
       * This prevents auth lock/deadlock issues.
       */
      if (
        event === "SIGNED_IN" ||
        event === "SIGNED_OUT" ||
        event === "TOKEN_REFRESHED" ||
        event === "USER_UPDATED"
      ) {
        setTimeout(async () => {
          await updateAccountUI();

          if (event === "SIGNED_OUT") {
            closeModal();
          }
        }, 0);
      }
    });
  }

  /* =========================================================
     20. INITIALIZATION
  ========================================================= */

  async function initializeApp() {
    const year = $("currentYear");

    if (year) {
      year.textContent = new Date().getFullYear();
    }

    initializeEvents();
    initializeSlideshow();

    applyLanguage();

    if (
      !window.supabase ||
      typeof window.supabase.createClient !== "function"
    ) {
      logError("Supabase", "Supabase library was not loaded.");

      showToast(t("databaseUnavailable"), "error");

      showError($("categoriesGrid"), t("databaseUnavailable"));
      showError($("stonesGrid"), t("databaseUnavailable"));
      showError($("listingsGrid"), t("databaseUnavailable"));

      return;
    }

    try {
      db = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
      );

    } catch (error) {
      logError("createClient", error);
      showToast(t("databaseUnavailable"), "error");
      return;
    }

    registerAuthListener();

    await initializeAuth();

    await Promise.allSettled([
      loadCategories(),
      loadStones(),
      loadListings()
    ]);

    authInitialized = true;

    console.info("[HAJAR FUSION] Application initialized.");
  }

  /* =========================================================
     21. START APPLICATION
  ========================================================= */

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeApp, {
      once: true
    });
  } else {
    initializeApp();
  }

})();
