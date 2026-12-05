
/* =========================================================
   HAJAR FUSION — Application Core
   Version: 2.0
   ========================================================= */

(() => {
  "use strict";

  /* =========================
     1. SUPABASE CONFIGURATION
  ========================= */

  const SUPABASE_URL = "https://oomfogjtaxdydecucmne.supabase.co";
  const SUPABASE_KEY = "sb_publishable_uFg834aRJMcLDpQEHCmDWA_jMMxODOG";

  let db = null;
  let currentUser = null;
  let currentSession = null;
  let currentLanguage = "ar";
  let selectedStoneId = null;
  let selectedStoneName = "";
  let allStones = [];
  let allCategories = [];
  let allListings = [];
  let userRoles = [];
  let activeAccountType = null;
  let authInitialized = false;

  const $ = (id) => document.getElementById(id);

  const ACCOUNT_LABELS = {
    buyer: "مشتري",
    trader: "تاجر",
    company: "شركة"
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

  /* =========================
     2. GENERAL HELPERS
  ========================= */

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function formatPrice(value, currency = "EGP") {
    if (value === null || value === undefined || value === "") {
      return "السعر عند التواصل";
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
      return escapeHTML(value);
    }

    return new Intl.NumberFormat("ar-EG", {
      maximumFractionDigits: 2
    }).format(number) + " " + escapeHTML(currency);
  }

  function getStoneName(stone) {
    if (!stone) return "حجر غير محدد";

    if (currentLanguage === "en") {
      return stone.name_en || stone.name_ar || "Stone";
    }

    return stone.name_ar || stone.name_en || "حجر";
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

  function setLoading(element, message = "جاري التحميل...") {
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

  function requireLogin(message = "سجل الدخول أولاً للمتابعة") {
    if (currentUser) return true;

    showToast(message, "warning");
    showLoginForm();
    return false;
  }

  function getAccountName(type) {
    return ACCOUNT_LABELS[type] || type;
  }

  /* =========================
     3. LANGUAGE
  ========================= */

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
      marketEyebrow: "السوق المفتوح",
      marketTitle: "عروض الأحجار والأسعار",
      marketLead: "اختر نوع الحجر لمشاهدة العروض المنشورة من التجار والشركات.",
      allOffers: "كل العروض المتاحة",
      showAll: "عرض الكل",
      partners: "شركاؤنا",
      companiesTitle: "التجار والشركات والموردون",
      companiesLead: "تظهر بيانات التواصل الخاصة بالمورد بعد تسجيل الدخول وبحسب صلاحيات الحساب.",
      supplierTitle: "مجتمع واحد لقطاع الحجر الطبيعي",
      supplierText: "يمكن للتجار والشركات إنشاء حسابات متعددة الأنشطة ونشر عروضهم بعد مراجعتها.",
      joinSuppliers: "انضم كمورد",
      aboutTitle: "WHERE STONE MEETS THE WORLD",
      aboutText: "منصة تجمع عالم الأحجار الطبيعية في مكان واحد؛ كتالوج للاكتشاف وسوق لمقارنة العروض وربط المشترين بالموردين.",
      search: "بحث",
      searchPlaceholder: "ابحث عن اسم الحجر..."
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
      marketEyebrow: "Open Marketplace",
      marketTitle: "Stone Offers & Prices",
      marketLead: "Choose a stone type to view offers from traders and companies.",
      allOffers: "All Available Offers",
      showAll: "Show All",
      partners: "Our Partners",
      companiesTitle: "Traders, Companies & Suppliers",
      companiesLead: "Supplier contact details are available after login according to account permissions.",
      supplierTitle: "One Community for the Natural Stone Industry",
      supplierText: "Traders and companies can create multi-activity accounts and publish offers after review.",
      joinSuppliers: "Join as Supplier",
      aboutTitle: "WHERE STONE MEETS THE WORLD",
      aboutText: "A platform bringing the natural stone industry together through discovery, offers and supplier connections.",
      search: "Search",
      searchPlaceholder: "Search stone name..."
    }
  };

  function applyLanguage() {
    const dictionary = translations[currentLanguage];

    document.documentElement.lang = currentLanguage;
    document.documentElement.dir = currentLanguage === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.dataset.i18n;

      if (dictionary[key]) {
        element.textContent = dictionary[key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      const key = element.dataset.i18nPlaceholder;

      if (dictionary[key]) {
        element.placeholder = dictionary[key];
      }
    });

    const languageButton = $("languageBtn");

    if (languageButton) {
      languageButton.textContent = currentLanguage === "ar" ? "EN" : "AR";
    }

    renderCategories();
    renderStones();
    renderListings(allListings);
  }

  function toggleLanguage() {
    currentLanguage = currentLanguage === "ar" ? "en" : "ar";
    applyLanguage();
  }

  /* =========================
     4. CATEGORIES
  ========================= */

  async function loadCategories() {
    const container = $("categoriesGrid");

    setLoading(container, "جاري تحميل التصنيفات...");

    if (!db) {
      showError(container, "الاتصال بقاعدة البيانات غير متاح.");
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
      showError(container, "تعذر تحميل التصنيفات. حاول تحديث الصفحة.");
    }
  }

  function renderCategories() {
    const container = $("categoriesGrid");
    if (!container) return;

    if (!allCategories.length) {
      showEmpty(container, "لا توجد تصنيفات متاحة حالياً.");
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
          data-category-id="${escapeHTML(category.id)}"
        >
          <img
            src="${escapeHTML(image)}"
            alt="${escapeHTML(name)}"
            loading="lazy"
            onerror="this.src='${fallbackImage("stone")}'"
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
      <option value="">كل التصنيفات</option>
      ${allCategories.map((category) => {
        const name = currentLanguage === "en"
          ? category.name_en || category.name_ar
          : category.name_ar || category.name_en;

        return `
          <option value="${escapeHTML(category.id)}">
            ${escapeHTML(name)}
          </option>
        `;
      }).join("")}
    `;

    if (previousValue) select.value = previousValue;
  }

  /* =========================
     5. STONE TYPES
  ========================= */

  async function loadStones() {
    const container = $("stonesGrid");

    setLoading(container, "جاري تحميل أنواع الأحجار...");

    if (!db) {
      showError(container, "الاتصال بقاعدة البيانات غير متاح.");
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
      showError(container, "تعذر تحميل أنواع الأحجار.");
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
      <option value="">كل البلدان</option>
      ${countries.map((country) => `
        <option value="${escapeHTML(country)}">
          ${escapeHTML(country)}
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
    if (count) count.textContent = `${stones.length} حجر`;

    if (!stones.length) {
      showEmpty(container, "لا توجد أحجار مطابقة للبحث.");
      return;
    }

    container.innerHTML = stones.map((stone) => {
      const name = getStoneName(stone);
      const image = stone.image_url || fallbackImage("stone");

      return `
        <article class="stone-card">
          <img
            src="${escapeHTML(image)}"
            alt="${escapeHTML(name)}"
            loading="lazy"
            onerror="this.src='${fallbackImage("stone")}'"
          >

          <div class="stone-card-content">
            <h3>${escapeHTML(name)}</h3>

            ${
              stone.origin_country
                ? `<p class="muted">${escapeHTML(stone.origin_country)}</p>`
                : ""
            }

            <button
              type="button"
              class="btn btn-primary stone-offers-btn"
              data-stone-id="${escapeHTML(stone.id)}"
              data-stone-name="${escapeHTML(name)}"
            >
              اكتشف الأسعار والبيع
            </button>
          </div>
        </article>
      `;
    }).join("");
  }

  function showStoneListings(stoneId, stoneName) {
    selectedStoneId = stoneId;
    selectedStoneName = stoneName || "";

    const label = $("selectedStoneLabel");

    if (label) {
      label.textContent = `عروض ${selectedStoneName}`;
    }

    loadListings(stoneId);

    $("marketplace")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  /* =========================
     6. MARKETPLACE
  ========================= */

  async function loadListings(stoneId = null) {
    const container = $("listingsGrid");

    setLoading(container, "جاري تحميل العروض...");

    if (!db) {
      showError(container, "الاتصال بقاعدة البيانات غير متاح.");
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
      showError(container, "تعذر تحميل العروض حالياً.");
    }
  }

  async function renderListings(listings) {
    const container = $("listingsGrid");
    if (!container) return;

    if (!listings || !listings.length) {
      showEmpty(container, "لا توجد عروض متاحة لهذا الحجر حالياً.");
      return;
    }

    const stoneIds = [
      ...new Set(listings.map((listing) => listing.stone_type_id).filter(Boolean))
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
      const stoneName = stoneMap[listing.stone_type_id] || "حجر طبيعي";
      const unit = listing.unit || "متر";
      const currency = listing.currency || "EGP";

      return `
        <article class="listing-card">
          <img
            src="${escapeHTML(image)}"
            alt="${escapeHTML(listing.title || stoneName)}"
            loading="lazy"
            onerror="this.src='${fallbackImage("marble")}'"
          >

          <div class="listing-card-content">
            <span class="eyebrow">${escapeHTML(stoneName)}</span>

            <h3>${escapeHTML(listing.title || stoneName)}</h3>

            ${
              listing.description
                ? `<p>${escapeHTML(listing.description)}</p>`
                : ""
            }

            <strong class="listing-price">
              ${formatPrice(listing.price, currency)}
              ${listing.price ? `<small>/ ${escapeHTML(unit)}</small>` : ""}
            </strong>

            <div class="listing-details">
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
                listing.quantity
                  ? `<span>الكمية: ${escapeHTML(listing.quantity)}</span>`
                  : ""
              }
            </div>

            <button
              type="button"
              class="btn btn-primary contact-supplier-btn"
              data-seller-id="${escapeHTML(listing.seller_id)}"
            >
              بيانات المورد
            </button>
          </div>
        </article>
      `;
    }).join("");
  }

  async function showSupplierContact(sellerId) {
    if (!requireLogin("سجل الدخول لعرض بيانات المورد")) return;

    if (sellerId === currentUser.id) {
      showToast("هذا العرض منشور من حسابك.", "info");
      return;
    }

    openModal(`
      <div class="form-container">
        <h2 id="modalTitle">بيانات المورد</h2>
        <p>جاري تحميل بيانات المورد...</p>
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
            <h2 id="modalTitle">بيانات المورد</h2>
            <p>بيانات التواصل غير متاحة حالياً.</p>
            <p class="muted">قد يكون المورد لم يستكمل بيانات شركته أو أن صلاحيات القراءة لا تسمح بعرضها.</p>
          </div>
        `);
        return;
      }

      const businessName =
        data.business_name || data.company_name || "مورد";

      const phone = data.phone || data.mobile || "";
      const email = data.email || "";
      const city = data.city || "";
      const governorate = data.governorate || "";
      const description = data.description || "";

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
              ? `<p>الموقع: ${escapeHTML([city, governorate].filter(Boolean).join(" - "))}</p>`
              : ""
          }

          ${
            phone
              ? `<p>الهاتف: <a href="tel:${escapeHTML(phone)}">${escapeHTML(phone)}</a></p>`
              : ""
          }

          ${
            email
              ? `<p>البريد الإلكتروني: <a href="mailto:${escapeHTML(email)}">${escapeHTML(email)}</a></p>`
              : ""
          }

          ${
            !phone && !email
              ? `<p class="muted">لم يضف المورد بيانات تواصل متاحة.</p>`
              : ""
          }
        </div>
      `);

    } catch (error) {
      logError("showSupplierContact", error);

      openModal(`
        <div class="form-container">
          <h2 id="modalTitle">بيانات المورد</h2>
          <p>تعذر الوصول إلى بيانات التواصل.</p>
          <p class="muted">قد تكون هناك مشكلة في صلاحيات قراءة بيانات الموردين.</p>
        </div>
      `);
    }
  }

  /* =========================
     7. REGISTRATION
  ========================= */

  function showRegisterForm() {
    const activitySections = Object.entries(ACCOUNT_ACTIVITIES)
      .map(([type, activities]) => `
        <div class="activity-group" data-activity-group="${type}">
          <h4>${ACCOUNT_LABELS[type]}</h4>

          <div class="activity-options">
            ${activities.map((activity) => `
              <label class="checkbox-option">
                <input
                  type="checkbox"
                  name="activities"
                  value="${escapeHTML(activity)}"
                  data-parent-type="${type}"
                >
                <span>${escapeHTML(activity)}</span>
              </label>
            `).join("")}
          </div>
        </div>
      `).join("");

    openModal(`
      <div class="form-container">
        <h2 id="modalTitle">إنشاء حساب جديد</h2>
        <p>اختر نوع الحساب أو أكثر من نوع حسب نشاطك.</p>

        <form id="registerForm">

          <div class="form-group">
            <label>نوع الحساب</label>

            <div class="account-type-options">
              ${Object.entries(ACCOUNT_LABELS).map(([type, label]) => `
                <label class="checkbox-option">
                  <input
                    type="checkbox"
                    name="accountTypes"
                    value="${type}"
                    class="account-type-checkbox"
                  >
                  <span>${label}</span>
                </label>
              `).join("")}
            </div>
          </div>

          <div id="registrationActivities">
            ${activitySections}
          </div>

          <div class="form-group">
            <label for="registerName">الاسم الكامل</label>
            <input id="registerName" type="text" required maxlength="120">
          </div>

          <div class="form-group">
            <label for="registerPhone">رقم الهاتف</label>
            <input id="registerPhone" type="tel" maxlength="30">
          </div>

          <div class="form-group">
            <label for="registerEmail">البريد الإلكتروني</label>
            <input id="registerEmail" type="email" required autocomplete="email">
          </div>

          <div class="form-group">
            <label for="registerPassword">كلمة المرور</label>
            <input
              id="registerPassword"
              type="password"
              required
              minlength="8"
              autocomplete="new-password"
            >
          </div>

          <div class="form-group">
            <label for="registerPasswordConfirm">تأكيد كلمة المرور</label>
            <input
              id="registerPasswordConfirm"
              type="password"
              required
              minlength="8"
              autocomplete="new-password"
            >
          </div>

          <button class="btn btn-primary" type="submit">
            إنشاء الحساب
          </button>

          <p class="form-switch">
            لديك حساب بالفعل؟
            <button type="button" class="text-button" id="switchToLogin">
              تسجيل الدخول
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

    const accountTypes = getCheckedValues("accountTypes");
    const activities = getCheckedValues("activities");

    const fullName = $("registerName")?.value.trim();
    const phone = $("registerPhone")?.value.trim();
    const email = $("registerEmail")?.value.trim();
    const password = $("registerPassword")?.value;
    const confirmPassword = $("registerPasswordConfirm")?.value;

    if (!accountTypes.length) {
      showToast("اختر نوع حساب واحداً على الأقل.", "warning");
      return;
    }

    if (!fullName || !email || !password) {
      showToast("أكمل البيانات المطلوبة.", "warning");
      return;
    }

    if (password.length < 8) {
      showToast("كلمة المرور يجب ألا تقل عن 8 أحرف.", "warning");
      return;
    }

    if (password !== confirmPassword) {
      showToast("كلمتا المرور غير متطابقتين.", "warning");
      return;
    }

    const submitButton = event.submitter;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "جاري إنشاء الحساب...";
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
            <h2 id="modalTitle">تم إنشاء الحساب</h2>
            <p>قد تحتاج إلى تأكيد بريدك الإلكتروني قبل تسجيل الدخول.</p>
            <button class="btn btn-primary" id="backToLogin" type="button">
              العودة لتسجيل الدخول
            </button>
          </div>
        `);

        return;
      }

      showToast("تم إنشاء الحساب بنجاح.", "success");
      closeModal();

    } catch (error) {
      logError("handleRegister", error);
      showToast(error.message || "تعذر إنشاء الحساب.", "error");

    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "إنشاء الحساب";
      }
    }
  }

  /* =========================
     8. LOGIN / LOGOUT
  ========================= */

  function showLoginForm() {
    openModal(`
      <div class="form-container">
        <h2 id="modalTitle">تسجيل الدخول</h2>

        <form id="loginForm">
          <div class="form-group">
            <label for="loginEmail">البريد الإلكتروني</label>
            <input
              id="loginEmail"
              type="email"
              required
              autocomplete="email"
            >
          </div>

          <div class="form-group">
            <label for="loginPassword">كلمة المرور</label>
            <input
              id="loginPassword"
              type="password"
              required
              autocomplete="current-password"
            >
          </div>

          <button class="btn btn-primary" type="submit">
            دخول
          </button>

          <p class="form-switch">
            ليس لديك حساب؟
            <button type="button" class="text-button" id="switchToRegister">
              إنشاء حساب
            </button>
          </p>
        </form>
      </div>
    `);
  }

  async function handleLogin(event) {
    event.preventDefault();

    const email = $("loginEmail")?.value.trim();
    const password = $("loginPassword")?.value;

    if (!email || !password) {
      showToast("أدخل البريد الإلكتروني وكلمة المرور.", "warning");
      return;
    }

    const submitButton = event.submitter;

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "جاري الدخول...";
    }

    try {
      const { error } = await db.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      closeModal();
      showToast("تم تسجيل الدخول بنجاح.", "success");

    } catch (error) {
      logError("handleLogin", error);
      showToast(error.message || "بيانات تسجيل الدخول غير صحيحة.", "error");

    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "دخول";
      }
    }
  }

  async function logout() {
    if (!db) return;

    try {
      const { error } = await db.auth.signOut();

      if (error) throw error;

      closeModal();
      showToast("تم تسجيل الخروج.", "success");

    } catch (error) {
      logError("logout", error);
      showToast("تعذر تسجيل الخروج.", "error");
    }
  }

  /* =========================
     9. AUTH STATE
  ========================= */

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
      updateAccountUI();
    }
  }

  async function loadUserRoles() {
    if (!currentUser) {
      userRoles = [];
      activeAccountType = null;
      return;
    }

    try {
      const { data, error } = await db
        .from("hf_account_roles")
        .select("account_type")
        .eq("user_id", currentUser.id);

      if (error) throw error;

      userRoles = [
        ...new Set((data || [])
          .map((row) => row.account_type)
          .filter((type) => ACCOUNT_LABELS[type]))
      ];

    } catch (error) {
      logError("loadUserRoles", error);

      const metadata = currentUser.user_metadata || {};
      const metadataRoles = metadata.account_types;

      userRoles = Array.isArray(metadataRoles)
        ? metadataRoles.filter((type) => ACCOUNT_LABELS[type])
        : [];
    }

    if (!userRoles.length) {
      userRoles = ["buyer"];
    }

    if (!activeAccountType || !userRoles.includes(activeAccountType)) {
      activeAccountType = userRoles[0];
    }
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

      switcher.innerHTML = userRoles.map((role) => `
        <option value="${escapeHTML(role)}">
          ${escapeHTML(getAccountName(role))}
        </option>
      `).join("");

      switcher.value = activeAccountType;
    }
  }

  function switchAccount(type) {
    if (!userRoles.includes(type)) return;

    activeAccountType = type;

    showToast(`تم التبديل إلى حساب ${getAccountName(type)}.`, "success");

    if ($("accountSwitcher")) {
      $("accountSwitcher").value = type;
    }

    if ($("dashboardBtn") && !$("dashboardBtn").hidden) {
      showDashboard();
    }
  }

  /* =========================
     10. DASHBOARD
  ========================= */

  async function showDashboard() {
    if (!requireLogin()) return;

    const role = getSelectedAccountType();

    openModal(`
      <div class="dashboard-container">
        <h2 id="modalTitle">لوحة التحكم</h2>

        <p class="muted">
          نوع الحساب الحالي: ${escapeHTML(getAccountName(role))}
        </p>

        <div class="dashboard-actions">
          ${
            role === "trader" || role === "company"
              ? `
                <button class="btn btn-primary" id="addListingBtn" type="button">
                  إضافة عرض جديد
                </button>
              `
              : ""
          }

          <button class="btn btn-outline" id="refreshMyListings" type="button">
            تحديث عروضي
          </button>
        </div>

        <div id="myListingsContainer">
          <div class="loading-state">جاري تحميل عروضك...</div>
        </div>
      </div>
    `);

    loadMyListings();
  }

  async function loadMyListings() {
    const container = $("myListingsContainer");
    if (!container || !currentUser) return;

    setLoading(container, "جاري تحميل عروضك...");

    try {
      const { data, error } = await db
        .from("hf_listings")
        .select(LISTING_FIELDS)
        .eq("seller_id", currentUser.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (!data || !data.length) {
        showEmpty(container, "لم تنشر أي عروض حتى الآن.");
        return;
      }

      container.innerHTML = `
        <h3>عروضي</h3>

        <div class="my-listings">
          ${data.map((listing) => `
            <article class="my-listing-item">
              <div>
                <strong>${escapeHTML(listing.title || "عرض حجر طبيعي")}</strong>
                <p>${formatPrice(listing.price, listing.currency || "EGP")}</p>
              </div>

              <span class="listing-status status-${escapeHTML(listing.status)}">
                ${escapeHTML(getStatusLabel(listing.status))}
              </span>
            </article>
          `).join("")}
        </div>
      `;

    } catch (error) {
      logError("loadMyListings", error);
      showError(container, "تعذر تحميل عروضك.");
    }
  }

  function getStatusLabel(status) {
    const labels = {
      pending: "قيد المراجعة",
      active: "نشط",
      rejected: "مرفوض",
      inactive: "غير نشط"
    };

    return labels[status] || status || "غير محدد";
  }

  /* =========================
     11. ADD LISTING
  ========================= */

  function showAddListingForm() {
    if (!requireLogin()) return;

    const role = getSelectedAccountType();

    if (!["trader", "company"].includes(role)) {
      showToast("إضافة العروض متاحة لحساب التاجر أو الشركة.", "warning");
      return;
    }

    if (!allStones.length) {
      showToast("انتظر تحميل أنواع الأحجار أولاً.", "warning");
      return;
    }

    openModal(`
      <div class="form-container">
        <h2 id="modalTitle">إضافة عرض جديد</h2>
        <p>سيظهر العرض بعد مراجعته واعتماده.</p>

        <form id="addListingForm">

          <div class="form-group">
            <label for="listingStone">نوع الحجر</label>
            <select id="listingStone" required>
              <option value="">اختر الحجر</option>

              ${allStones.map((stone) => `
                <option value="${escapeHTML(stone.id)}">
                  ${escapeHTML(getStoneName(stone))}
                </option>
              `).join("")}
            </select>
          </div>

          <div class="form-group">
            <label for="listingTitle">عنوان العرض</label>
            <input id="listingTitle" type="text" required maxlength="160">
          </div>

          <div class="form-group">
            <label for="listingDescription">وصف العرض</label>
            <textarea id="listingDescription" rows="3"></textarea>
          </div>

          <div class="form-group">
            <label for="listingPrice">السعر</label>
            <input id="listingPrice" type="number" min="0" step="0.01">
          </div>

          <div class="form-group">
            <label for="listingCurrency">العملة</label>
            <select id="listingCurrency">
              <option value="EGP">جنيه مصري</option>
              <option value="USD">دولار أمريكي</option>
            </select>
          </div>

          <div class="form-group">
            <label for="listingUnit">وحدة البيع</label>
            <select id="listingUnit">
              <option value="متر مربع">متر مربع</option>
              <option value="متر طولي">متر طولي</option>
              <option value="قطعة">قطعة</option>
              <option value="لوح">لوح</option>
              <option value="طن">طن</option>
            </select>
          </div>

          <div class="form-group">
            <label for="listingQuantity">الكمية المتاحة</label>
            <input id="listingQuantity" type="number" min="0" step="0.01">
          </div>

          <div class="form-group">
            <label for="listingGovernorate">المحافظة</label>
            <input id="listingGovernorate" type="text">
          </div>

          <div class="form-group">
            <label for="listingFinish">نوع التشطيب</label>
            <input id="listingFinish" type="text" placeholder="مصقول، مط، مشطوف...">
          </div>

          <div class="form-group">
            <label for="listingDimensions">الأبعاد</label>
            <input id="listingDimensions" type="text" placeholder="مثال: 60 × 120 سم">
          </div>

          <div class="form-group">
            <label for="listingImage">رابط صورة العرض</label>
            <input id="listingImage" type="url" placeholder="https://">
          </div>

          <button class="btn btn-primary" type="submit">
            نشر العرض للمراجعة
          </button>

        </form>
      </div>
    `);
  }

  async function handleAddListing(event) {
    event.preventDefault();

    if (!currentUser) {
      showToast("سجل الدخول أولاً.", "warning");
      return;
    }

    const stoneTypeId = $("listingStone")?.value;
    const title = $("listingTitle")?.value.trim();

    if (!stoneTypeId || !title) {
      showToast("اختر الحجر واكتب عنوان العرض.", "warning");
      return;
    }

    const priceValue = $("listingPrice")?.value;
    const quantityValue = $("listingQuantity")?.value;

    const price = priceValue === "" ? null : Number(priceValue);
    const quantity = quantityValue === "" ? null : Number(quantityValue);

    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      showToast("أدخل سعراً صحيحاً.", "warning");
      return;
    }

    if (quantity !== null && (!Number.isFinite(quantity) || quantity < 0)) {
      showToast("أدخل كمية صحيحة.", "warning");
      return;
    }

    const submitButton = event.submitter;

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "جاري إرسال العرض...";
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

      showToast("تم إرسال العرض للمراجعة بنجاح.", "success");

      await showDashboard();

    } catch (error) {
      logError("handleAddListing", error);
      showToast(error.message || "تعذر نشر العرض.", "error");

    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "نشر العرض للمراجعة";
      }
    }
  }

  /* =========================
     12. EVENT HANDLING
  ========================= */

  function safeListen(id, eventName, callback) {
    const element = $(id);

    if (!element) {
      console.warn(`[HAJAR FUSION] Element #${id} not found.`);
      return;
    }

    element.addEventListener(eventName, callback);
  }

  function initializeEvents() {
    safeListen("loginBtn", "click", showLoginForm);
    safeListen("registerBtn", "click", showRegisterForm);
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

      nav.classList.toggle("active");

      button?.setAttribute(
        "aria-expanded",
        nav.classList.contains("active") ? "true" : "false"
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
      if (label) label.textContent = "كل العروض المتاحة";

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
        showStoneListings(
          stoneButton.dataset.stoneId,
          stoneButton.dataset.stoneName
        );

        return;
      }

      const contactButton = event.target.closest(".contact-supplier-btn");

      if (contactButton) {
        showSupplierContact(contactButton.dataset.sellerId);
        return;
      }

      const navLink = event.target.closest("#mainNav a");

      if (navLink) {
        $("mainNav")?.classList.remove("active");
        $("menuBtn")?.setAttribute("aria-expanded", "false");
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
      }
    });
  }

  /* =========================
     13. HERO SLIDESHOW
  ========================= */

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

  /* =========================
     14. INITIALIZATION
  ========================= */

  async function initializeApp() {
    const year = $("currentYear");

    if (year) {
      year.textContent = new Date().getFullYear();
    }

    initializeEvents();
    initializeSlideshow();

    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      logError("Supabase", "Supabase library was not loaded.");
      showToast("تعذر تحميل خدمة قاعدة البيانات.", "error");

      showError($("categoriesGrid"), "تعذر الاتصال بقاعدة البيانات.");
      showError($("stonesGrid"), "تعذر الاتصال بقاعدة البيانات.");
      showError($("listingsGrid"), "تعذر الاتصال بقاعدة البيانات.");

      return;
    }

    try {
      db = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
      );

    } catch (error) {
      logError("createClient", error);
      showToast("حدث خطأ أثناء الاتصال بقاعدة البيانات.", "error");
      return;
    }

    applyLanguage();

    await initializeAuth();

    // كل جزء يتحمل بشكل مستقل حتى لا يمنع خطأ جزء بقية الموقع.
    await Promise.allSettled([
      loadCategories(),
      loadStones(),
      loadListings()
    ]);

    db.auth.onAuthStateChange(async (event, session) => {
      currentSession = session;
      currentUser = session?.user || null;

      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "TOKEN_REFRESHED") {
        await updateAccountUI();
      }

      if (event === "SIGNED_OUT") {
        closeModal();
      }
    });

    console.info("[HAJAR FUSION] Application initialized.");
  }

  /* =========================
     15. START
  ========================= */

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeApp, {
      once: true
    });
  } else {
    initializeApp();
  }

})();
