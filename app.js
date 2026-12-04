"use strict";

/* HAJAR FUSION - single-page frontend.
   Supabase schema is read defensively because deployments may have optional columns. */
const SUPABASE_URL = "https://oomfogjtaxdydecucmne.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_uFg834aRJMcLDpQEHCmDWA_jMMxODOG";

const TABLES = {
  families: "stone_families",
  catalog: "stone_catalog",
  submissions: "stone_submissions",
  products: "products",
  companies: "companies",
  contacts: "company_contacts",
  accounts: "accounts"
};
const BUCKET = "product-images";
const db = window.supabase?.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const I18N = {
  ar: {
    catalog:"كتالوج الأحجار",products:"المنتجات",companies:"الشركات",dashboard:"لوحة الشركة",login:"دخول / حساب جديد",
    eyebrow:"من قلب صناعة الحجر الطبيعي",heroTitle:'كتالوج الرخام والجرانيت <em>وسوقه</em> في مكان واحد',
    heroDesc:"تصفح أصناف الأحجار الطبيعية المتداولة في مصر، واعرف المنشأ واللون، ثم أنشئ حسابًا مجانيًا لتصل إلى بيانات التواصل مع الشركات.",
    search:"بحث",catalogEyebrow:"اكتشف الخامات",catalogTitle:"كتالوج الأحجار الطبيعية",catalogDesc:"اختر العائلة ثم صفّ حسب المنشأ واللون",
    allOrigins:"كل المناشئ",allColors:"كل الألوان",other:"نوع آخر؟ أرسله للمراجعة",noStones:"لا توجد أحجار مطابقة لبحثك.",
    marketEyebrow:"من المورد مباشرة",productsTitle:"المنتجات المعروضة",productsDesc:"بضاعة فعلية من الشركات، بصور ترفعها كل شركة",
    noProducts:"لا توجد منتجات معروضة حاليًا.",networkEyebrow:"شبكة الموردين",companiesTitle:"الشركات والموردون",
    companiesDesc:"الشركات المسجلة على المنصة",noCompanies:"لا توجد شركات ظاهرة حاليًا.",
    dashboardEyebrow:"إدارة نشاطك",dashboardDesc:"أضف منتجاتك وأدرها من مكان واحد",addProduct:"إضافة منتج جديد",
    requiredHint:"الحقول المعلّمة بنجمة مطلوبة",productName:"اسم المنتج *",stoneType:"الصنف من الكتالوج",
    notSpecified:"غير محدد",price:"السعر",currency:"العملة",quantity:"الكمية",unit:"الوحدة",sqm:"متر مربع",cbm:"متر مكعب",
    ton:"طن",piece:"قطعة",availability:"التوفر",available:"متوفر",limited:"كمية محدودة",onRequest:"عند الطلب",
    unavailable:"غير متوفر",description:"الوصف",images:"صور البضاعة",imageHint:"يمكنك اختيار أكثر من صورة. الحد الأقصى 5 صور، 5 ميجابايت للصورة.",
    publish:"نشر المنتج",myProducts:"منتجاتي",refresh:"تحديث",footerText:"منصة تجمع عالم الحجر الطبيعي في مكان واحد.",
    statOne:"جودة تبدأ من المصدر",statTwo:"سوق واحد وموردون متعددون",statThree:"تواصل مباشر بين الشركات والعملاء",
    loginTitle:"تسجيل الدخول",signupTitle:"إنشاء حساب جديد",email:"البريد الإلكتروني",password:"كلمة المرور",
    fullName:"الاسم بالكامل",accountType:"نوع الحساب",buyer:"مشتري",trader:"تاجر",company:"شركة / مورد",
    signIn:"دخول",signUp:"إنشاء الحساب",forgot:"نسيت كلمة المرور؟",switchSignup:"ليس لديك حساب؟ إنشاء حساب",
    switchLogin:"لديك حساب بالفعل؟ تسجيل الدخول",logout:"تسجيل الخروج",contact:"بيانات التواصل متاحة بعد تسجيل الدخول",
    contactCompany:"تواصل مع الشركة",noContact:"لم تضف الشركة بيانات تواصل عامة.",origin:"المنشأ",color:"اللون",
    family:"العائلة",details:"التفاصيل",sendReview:"إرسال للمراجعة",otherName:"اسم الحجر أو النوع المقترح",
    send:"إرسال",cancel:"إلغاء",successSignup:"تم إنشاء الحساب. افحص بريدك إذا طُلب تأكيده.",
    successLogin:"تم تسجيل الدخول بنجاح.",successProduct:"تم نشر المنتج بنجاح.",error:"حدث خطأ: ",
    loginRequired:"سجّل الدخول أولًا.",companyRequired:"هذه الخاصية متاحة لحسابات الشركات فقط.",
    noMine:"لم تنشر أي منتجات بعد.",delete:"حذف",confirmDelete:"هل تريد حذف هذا المنتج؟",
    product:"منتج",companyName:"الشركة",noDescription:"لا يوجد وصف متاح.",noImage:"لا توجد صورة",
    priceOnRequest:"السعر عند التواصل",imageTooLarge:"حجم الصورة يجب ألا يتجاوز 5 ميجابايت.",
    maxImages:"يمكن رفع 5 صور كحد أقصى.",resetSent:"تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك.",
    searchPlaceholder:"ابحث عن الأحجار أو المنتجات...",submitted:"تم إرسال اقتراحك للمراجعة.",
    signOutDone:"تم تسجيل الخروج.",empty:"لا توجد بيانات متاحة.",unknown:"غير محدد",
    productDetails:"تفاصيل المنتج",companyDetails:"تفاصيل الشركة",accountCreated:"تم إنشاء الحساب"
  },
  en: {
    catalog:"Stone Catalog",products:"Products",companies:"Companies",dashboard:"Company Dashboard",login:"Login / Sign up",
    eyebrow:"At the heart of the natural stone industry",heroTitle:'Marble & granite <em>catalog and marketplace</em> in one place',
    heroDesc:"Explore natural stones traded in Egypt, discover their origin and color, and create a free account to connect with suppliers.",
    search:"Search",catalogEyebrow:"Explore materials",catalogTitle:"Natural Stone Catalog",catalogDesc:"Choose a family, then filter by origin and color",
    allOrigins:"All origins",allColors:"All colors",other:"Suggest another stone",noStones:"No stones match your search.",
    marketEyebrow:"Direct from suppliers",productsTitle:"Listed Products",productsDesc:"Real stock from companies, with photos uploaded by each supplier",
    noProducts:"No products are currently listed.",networkEyebrow:"Supplier network",companiesTitle:"Companies & Suppliers",
    companiesDesc:"Companies registered on the platform",noCompanies:"No companies are currently listed.",
    dashboardEyebrow:"Manage your business",dashboardDesc:"Add and manage your products in one place",addProduct:"Add a new product",
    requiredHint:"Fields marked with an asterisk are required",productName:"Product name *",stoneType:"Catalog stone",
    notSpecified:"Not specified",price:"Price",currency:"Currency",quantity:"Quantity",unit:"Unit",sqm:"Square meter",cbm:"Cubic meter",
    ton:"Ton",piece:"Piece",availability:"Availability",available:"Available",limited:"Limited quantity",onRequest:"On request",
    unavailable:"Unavailable",description:"Description",images:"Product photos",imageHint:"Select multiple photos. Maximum 5 images, 5 MB each.",
    publish:"Publish product",myProducts:"My products",refresh:"Refresh",footerText:"Bringing the natural stone world together in one place.",
    statOne:"Quality starts at the source",statTwo:"One marketplace, multiple suppliers",statThree:"Direct business-to-customer connections",
    loginTitle:"Login",signupTitle:"Create an account",email:"Email address",password:"Password",
    fullName:"Full name",accountType:"Account type",buyer:"Buyer",trader:"Trader",company:"Company / Supplier",
    signIn:"Login",signUp:"Create account",forgot:"Forgot password?",switchSignup:"No account? Sign up",
    switchLogin:"Already have an account? Login",logout:"Log out",contact:"Contact details are available after login",
    contactCompany:"Contact company",noContact:"This company has not added public contact details.",origin:"Origin",color:"Color",
    family:"Family",details:"Details",sendReview:"Submit for review",otherName:"Suggested stone name or type",
    send:"Submit",cancel:"Cancel",successSignup:"Account created. Check your email if confirmation is required.",
    successLogin:"Successfully logged in.",successProduct:"Product published successfully.",error:"Error: ",
    loginRequired:"Please log in first.",companyRequired:"This feature is available to company accounts only.",
    noMine:"You have not published any products yet.",delete:"Delete",confirmDelete:"Delete this product?",
    product:"Product",companyName:"Company",noDescription:"No description available.",noImage:"No image",
    priceOnRequest:"Price on request",imageTooLarge:"Each image must be 5 MB or smaller.",
    maxImages:"You can upload up to 5 images.",resetSent:"Password reset link sent to your email.",
    searchPlaceholder:"Search stones or products...",submitted:"Your suggestion was submitted for review.",
    signOutDone:"You have been logged out.",empty:"No data available.",unknown:"Not specified",
    productDetails:"Product details",companyDetails:"Company details",accountCreated:"Account created"
  }
};

let lang = localStorage.getItem("hf-language") || "ar";
let currentUser = null;
let currentAccount = null;
let families = [];
let stones = [];
let products = [];
let companies = [];
let selectedFamily = "all";
let searchTerm = "";

const $ = (id) => document.getElementById(id);
const tr = (key) => I18N[lang][key] || I18N.ar[key] || key;
const val = (obj, keys, fallback = "") => {
  for (const key of keys) if (obj && obj[key] !== undefined && obj[key] !== null && obj[key] !== "") return obj[key];
  return fallback;
};
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const localized = (row, base) => lang === "en"
  ? val(row, [`${base}_en`, `${base}_ar`, base, "name_en", "name_ar", "name"], tr("unknown"))
  : val(row, [`${base}_ar`, base, `${base}_en`, "name_ar", "name", "name_en"], tr("unknown"));

function toast(message, error = false) {
  const el = $("toast");
  el.textContent = message;
  el.classList.toggle("error", error);
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 3400);
}
function setLanguage(next) {
  lang = next;
  localStorage.setItem("hf-language", lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  $("langBtn").textContent = lang === "ar" ? "English" : "العربية";
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (I18N[lang][key]) el.innerHTML = I18N[lang][key];
  });
  $("q").placeholder = tr("searchPlaceholder");
  renderFamilies(); renderStones(); renderProducts(); renderCompanies();
  if (currentUser) renderMyProducts();
}
function showDialog(title, html) {
  $("dlgT").textContent = title;
  $("dlgB").innerHTML = html;
  if (!$("dlg").open) $("dlg").showModal();
}
function closeDialog() { if ($("dlg").open) $("dlg").close(); }
function safeImage(url) {
  if (!url || typeof url !== "string") return `<div class="image-placeholder">◆</div>`;
  return `<img src="${escapeHtml(url)}" alt="" loading="lazy" onerror="this.parentElement.innerHTML='<div class=&quot;image-placeholder&quot;>◆</div>'">`;
}
function imageUrls(row) {
  let urls = val(row, ["image_urls", "images"], []);
  if (typeof urls === "string") { try { urls = JSON.parse(urls); } catch { urls = [urls]; } }
  if (!Array.isArray(urls)) urls = [];
  const single = val(row, ["image_url", "image", "photo_url"]);
  if (single && !urls.includes(single)) urls.unshift(single);
  return urls.filter(Boolean);
}
function isActive(row) {
  return row?.is_active !== false && row?.active !== false && !["inactive", "rejected", "hidden"].includes(String(row?.status || "").toLowerCase());
}
function textForAvailability(value) {
  const map = {available:"available",limited:"limited",on_request:"onRequest",unavailable:"unavailable"};
  return tr(map[value] || "unknown");
}
function formatPrice(row) {
  const price = val(row, ["price", "unit_price"]);
  if (price === "" || price === null) return tr("priceOnRequest");
  return `${Number(price).toLocaleString(lang === "ar" ? "ar-EG" : "en-US")} ${escapeHtml(val(row, ["currency"], "EGP"))}`;
}
function matchesSearch(row) {
  if (!searchTerm) return true;
  const text = Object.values(row || {}).filter(v => typeof v === "string" || typeof v === "number").join(" ").toLowerCase();
  return text.includes(searchTerm.toLowerCase());
}
function setOptions(select, values, firstLabel) {
  const previous = select.value;
  select.innerHTML = `<option value="">${escapeHtml(firstLabel)}</option>` +
    [...new Set(values.filter(Boolean))].sort().map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join("");
  if ([...select.options].some(o => o.value === previous)) select.value = previous;
}
async function loadRows(table, orderColumn = null) {
  let query = db.from(table).select("*");
  if (orderColumn) query = query.order(orderColumn, {ascending:true});
  const {data,error} = await query.limit(500);
  if (error) {
    console.warn(`Could not load ${table}:`, error.message);
    return [];
  }
  return data || [];
}
async function loadData() {
  if (!db) {
    toast("Supabase library did not load. Check your internet connection.", true);
    return;
  }
  const [fam, catalog, prod, comp] = await Promise.all([
    loadRows(TABLES.families), loadRows(TABLES.catalog), loadRows(TABLES.products), loadRows(TABLES.companies)
  ]);
  families = fam.filter(isActive);
  stones = catalog.filter(isActive);
  products = prod.filter(isActive);
  companies = comp.filter(isActive);
  populateFilters();
  renderFamilies(); renderStones(); renderProducts(); renderCompanies(); populateStoneSelect();
}
function populateFilters() {
  setOptions($("fOrigin"), stones.map(s => val(s, ["origin","country_of_origin"])), tr("allOrigins"));
  setOptions($("fColor"), stones.map(s => val(s, ["color","main_color"])), tr("allColors"));
}
function renderFamilies() {
  const chips = [{id:"all",name:lang==="ar"?"الكل":"All"}, ...families.map(f => ({id:String(f.id),name:localized(f,"name")}))];
  $("famChips").innerHTML = chips.map(f => `<button class="chip ${String(selectedFamily)===String(f.id)?"active":""}" data-family="${escapeHtml(f.id)}" type="button">${escapeHtml(f.name)}</button>`).join("");
  $("famChips").querySelectorAll("[data-family]").forEach(btn => btn.addEventListener("click", () => {
    selectedFamily = btn.dataset.family; renderFamilies(); renderStones();
  }));
}
function renderStones() {
  const origin = $("fOrigin").value, color = $("fColor").value;
  const filtered = stones.filter(s => {
    const familyId = val(s, ["family_id"]);
    return (selectedFamily === "all" || String(familyId) === String(selectedFamily)) &&
      (!origin || val(s, ["origin","country_of_origin"]) === origin) &&
      (!color || val(s, ["color","main_color"]) === color) && matchesSearch(s);
  });
  $("catGrid").innerHTML = filtered.map(s => {
    const name = localized(s,"name");
    const family = families.find(f => String(f.id) === String(s.family_id));
    const img = val(s, ["image_url","image","photo_url"]);
    return `<article class="stone-card"><div class="card-image">${safeImage(img)}</div><div class="card-body">
      <h3>${escapeHtml(name)}</h3><p>${escapeHtml(val(s,["description_ar","description_en","description"],""))}</p>
      <div class="meta">${family?`<span>${escapeHtml(localized(family,"name"))}</span>`:""}${val(s,["origin"])?`<span>${escapeHtml(val(s,["origin"]))}</span>`:""}${val(s,["color"])?`<span>${escapeHtml(val(s,["color"]))}</span>`:""}</div>
      <div class="card-actions"><button class="btn btn-outline btn-small" type="button" data-stone="${escapeHtml(s.id)}">${escapeHtml(tr("details"))}</button></div>
    </div></article>`;
  }).join("");
  $("catEmpty").hidden = filtered.length > 0;
  $("catGrid").querySelectorAll("[data-stone]").forEach(b => b.addEventListener("click", () => {
    const s = stones.find(x => String(x.id) === b.dataset.stone); if (s) showStone(s);
  }));
}
function showStone(s) {
  const family = families.find(f => String(f.id) === String(s.family_id));
  showDialog(localized(s,"name"), `<div class="detail-list">
    <div><strong>${tr("family")}:</strong> ${escapeHtml(family?localized(family,"name"):tr("unknown"))}</div>
    <div><strong>${tr("origin")}:</strong> ${escapeHtml(val(s,["origin"],tr("unknown")))}</div>
    <div><strong>${tr("color")}:</strong> ${escapeHtml(val(s,["color"],tr("unknown")))}</div>
    <p>${escapeHtml(val(s,["description_ar","description_en","description"],tr("noDescription")))}</p>
  </div>`);
}
function renderProducts() {
  const filtered = products.filter(matchesSearch);
  $("prodGrid").innerHTML = filtered.map(p => {
    const imgs = imageUrls(p), name = localized(p,"name");
    const company = companies.find(c => String(c.id) === String(val(p,["company_id","account_id"])));
    return `<article class="product-card"><div class="card-image">${safeImage(imgs[0])}</div><div class="card-body">
      <h3>${escapeHtml(name)}</h3><p>${escapeHtml(val(p,["description"],tr("noDescription")))}</p>
      <div class="product-price">${formatPrice(p)}</div>
      <div class="meta"><span>${escapeHtml(textForAvailability(val(p,["availability"],"available")))}</span>${val(p,["quantity"])?`<span>${escapeHtml(p.quantity)} ${escapeHtml(val(p,["unit"],""))}</span>`:""}</div>
      <div class="card-actions"><button class="btn btn-outline btn-small" type="button" data-product="${escapeHtml(p.id)}">${tr("details")}</button>${company?`<button class="btn btn-small" type="button" data-company="${escapeHtml(company.id)}">${tr("company")}</button>`:""}</div>
    </div></article>`;
  }).join("");
  $("prodEmpty").hidden = filtered.length > 0;
  $("prodGrid").querySelectorAll("[data-product]").forEach(b => b.addEventListener("click", () => {
    const p = products.find(x => String(x.id) === b.dataset.product); if (p) showProduct(p);
  }));
  $("prodGrid").querySelectorAll("[data-company]").forEach(b => b.addEventListener("click", () => {
    const c = companies.find(x => String(x.id) === b.dataset.company); if (c) showCompany(c);
  }));
}
function showProduct(p) {
  const imgs = imageUrls(p);
  showDialog(tr("productDetails"), `<div class="detail-list">
    ${imgs[0]?`<div class="card-image">${safeImage(imgs[0])}</div>`:""}
    <div><strong>${tr("product")}:</strong> ${escapeHtml(localized(p,"name"))}</div>
    <div><strong>${tr("price")}:</strong> ${formatPrice(p)}</div>
    <div><strong>${tr("availability")}:</strong> ${escapeHtml(textForAvailability(p.availability))}</div>
    <div><strong>${tr("description")}:</strong> ${escapeHtml(val(p,["description"],tr("noDescription")))}</div>
    <p>${tr("contact")}</p><button class="btn" id="contactAfterLogin" type="button">${tr("contactCompany")}</button>
  </div>`);
  $("contactAfterLogin")?.addEventListener("click", () => {
    if (!currentUser) { closeDialog(); openAuth(); return; }
    const company = companies.find(c => String(c.id) === String(val(p,["company_id","account_id"])));
    if (company) showCompany(company); else toast(tr("noContact"));
  });
}
function renderCompanies() {
  const filtered = companies.filter(matchesSearch);
  $("compGrid").innerHTML = filtered.map(c => `<article class="company-card"><div class="card-body">
    <h3>${escapeHtml(val(c,["name","company_name","name_ar"],tr("company")))}</h3>
    <p>${escapeHtml(val(c,["description","about"],""))}</p>
    <div class="meta">${val(c,["city","governorate"])?`<span>${escapeHtml(val(c,["city","governorate"]))}</span>`:""}</div>
    <div class="card-actions"><button class="btn btn-outline btn-small" type="button" data-company="${escapeHtml(c.id)}">${tr("details")}</button></div>
  </div></article>`).join("");
  $("compEmpty").hidden = filtered.length > 0;
  $("compGrid").querySelectorAll("[data-company]").forEach(b => b.addEventListener("click", () => {
    const c = companies.find(x => String(x.id) === b.dataset.company); if (c) showCompany(c);
  }));
}
async function showCompany(c) {
  let contacts = [];
  if (currentUser) {
    const key = c.account_id || c.id;
    let result = await db.from(TABLES.contacts).select("*").eq("account_id", key).limit(10);
    if (result.error) result = await db.from(TABLES.contacts).select("*").eq("company_id", key).limit(10);
    contacts = result.data || [];
  }
  const contactHtml = currentUser
    ? (contacts.length ? contacts.map(x => `<div>${escapeHtml(val(x,["phone","mobile","email","whatsapp","contact_value"],""))}</div>`).join("") : `<p>${tr("noContact")}</p>`)
    : `<p>${tr("contact")}</p><button class="btn" id="loginToContact">${tr("login")}</button>`;
  showDialog(tr("companyDetails"), `<div class="detail-list">
    <div><strong>${tr("companyName")}:</strong> ${escapeHtml(val(c,["name","company_name"],tr("company")))}</div>
    <div>${escapeHtml(val(c,["description","about"],""))}</div>
    <div><strong>${tr("contactCompany")}:</strong>${contactHtml}</div>
  </div>`);
  $("loginToContact")?.addEventListener("click", () => { closeDialog(); openAuth(); });
}
function populateStoneSelect() {
  $("pStone").innerHTML = `<option value="">${tr("notSpecified")}</option>` + stones.map(s =>
    `<option value="${escapeHtml(s.id)}">${escapeHtml(localized(s,"name"))}</option>`).join("");
}
function openAuth(mode = "login") {
  const signup = mode === "signup";
  const roleOptions = [["buyer","buyer"],["trader","trader"],["company","company"]];
  showDialog(signup ? tr("signupTitle") : tr("loginTitle"), `
    <form class="modal-form" id="authForm">
      ${signup?`<div class="fld"><label>${tr("fullName")}</label><input id="authName" required maxlength="120"></div>
      <div class="fld"><label>${tr("accountType")}</label><select id="authRole">${roleOptions.map(([v,k])=>`<option value="${v}">${tr(k)}</option>`).join("")}</select></div>`:""}
      <div class="fld"><label>${tr("email")}</label><input id="authEmail" type="email" required autocomplete="email"></div>
      <div class="fld"><label>${tr("password")}</label><input id="authPassword" type="password" required minlength="6" autocomplete="${signup?"new-password":"current-password"}"></div>
      <button class="btn" type="submit">${signup?tr("signUp"):tr("signIn")}</button>
    </form>
    <div class="modal-switch">
      <button class="text-button" id="forgotBtn" type="button">${tr("forgot")}</button>
      <button class="text-button" id="switchAuth" type="button">${signup?tr("switchLogin"):tr("switchSignup")}</button>
    </div>`);
  $("authForm").addEventListener("submit", async e => {
    e.preventDefault();
    const email = $("authEmail").value.trim(), password = $("authPassword").value;
    let result;
    if (signup) {
      const metadata = {full_name:$("authName").value.trim(), account_type:$("authRole").value, role:$("authRole").value};
      result = await db.auth.signUp({email,password,options:{data:metadata}});
      if (!result.error && result.data.user) {
        await upsertAccount(result.data.user, metadata);
        toast(tr("successSignup")); closeDialog();
      }
    } else {
      result = await db.auth.signInWithPassword({email,password});
      if (!result.error) { toast(tr("successLogin")); closeDialog(); await refreshSession(); }
    }
    if (result?.error) toast(tr("error")+result.error.message, true);
  });
  $("switchAuth").addEventListener("click", () => openAuth(signup?"login":"signup"));
  $("forgotBtn").addEventListener("click", async () => {
    const email = $("authEmail").value.trim();
    if (!email) return toast(tr("email"), true);
    const {error} = await db.auth.resetPasswordForEmail(email, {redirectTo:location.origin + location.pathname});
    if (error) toast(tr("error")+error.message,true); else toast(tr("resetSent"));
  });
}
async function upsertAccount(user, metadata) {
  const payload = {
    id:user.id, user_id:user.id, email:user.email,
    name:metadata.full_name, full_name:metadata.full_name,
    account_type:metadata.account_type, role:metadata.role
  };
  // Try the common account identity columns; an RLS/schema mismatch must not block sign-up.
  let result = await db.from(TABLES.accounts).upsert(payload, {onConflict:"id"});
  if (result.error) {
    const minimal = {user_id:user.id,email:user.email,account_type:metadata.account_type};
    result = await db.from(TABLES.accounts).upsert(minimal, {onConflict:"user_id"});
  }
  if (result.error) console.warn("Account profile could not be saved:", result.error.message);
}
async function refreshSession() {
  if (!db) return;
  const {data} = await db.auth.getSession();
  currentUser = data.session?.user || null;
  currentAccount = null;
  if (currentUser) {
    let r = await db.from(TABLES.accounts).select("*").eq("id",currentUser.id).maybeSingle();
    if (r.error || !r.data) r = await db.from(TABLES.accounts).select("*").eq("user_id",currentUser.id).maybeSingle();
    currentAccount = r.data || {id:currentUser.id, user_id:currentUser.id, ...currentUser.user_metadata};
  }
  $("authBtn").textContent = currentUser ? tr("logout") : tr("login");
  const role = String(val(currentAccount,["account_type","role"],currentUser?.user_metadata?.account_type || "")).toLowerCase();
  const isCompany = ["company","supplier","trader","admin"].includes(role);
  $("dashLink").hidden = !currentUser || !isCompany;
  $("dash").hidden = !currentUser || !isCompany;
  if (currentUser && isCompany) renderMyProducts();
}
async function renderMyProducts() {
  if (!currentUser) return;
  const accountId = currentAccount?.id || currentAccount?.user_id || currentUser.id;
  let result = await db.from(TABLES.products).select("*").eq("account_id",accountId).order("created_at",{ascending:false});
  if (result.error) result = await db.from(TABLES.products).select("*").eq("company_id",accountId).order("created_at",{ascending:false});
  const rows = result.data || [];
  $("myProds").innerHTML = rows.length ? rows.map(p => `<div class="mine-row">
    <div><strong>${escapeHtml(localized(p,"name"))}</strong><p>${formatPrice(p)} · ${escapeHtml(textForAvailability(p.availability))}</p></div>
    <button class="btn btn-outline btn-small" type="button" data-delete="${escapeHtml(p.id)}">${tr("delete")}</button>
  </div>`).join("") : `<p class="empty-state">${tr("noMine")}</p>`;
  $("myProds").querySelectorAll("[data-delete]").forEach(b => b.addEventListener("click", async () => {
    if (!confirm(tr("confirmDelete"))) return;
    let del = await db.from(TABLES.products).delete().eq("id",b.dataset.delete).eq("account_id",accountId);
    if (del.error) del = await db.from(TABLES.products).delete().eq("id",b.dataset.delete).eq("company_id",accountId);
    if (del.error) toast(tr("error")+del.error.message,true);
    else { toast(tr("delete")); await loadData(); await renderMyProducts(); }
  }));
}
async function uploadImages(files, userId) {
  const urls = [];
  for (const file of files) {
    if (!file.type.startsWith("image/")) continue;
    if (file.size > 5*1024*1024) throw new Error(tr("imageTooLarge"));
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
    const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}-${safeName}`;
    const {error} = await db.storage.from(BUCKET).upload(path,file,{cacheControl:"3600",upsert:false});
    if (error) throw error;
    const {data} = db.storage.from(BUCKET).getPublicUrl(path);
    if (data?.publicUrl) urls.push(data.publicUrl);
  }
  return urls;
}
async function publishProduct(e) {
  e.preventDefault();
  if (!currentUser) return toast(tr("loginRequired"),true);
  const role = String(val(currentAccount,["account_type","role"],currentUser.user_metadata?.account_type || "")).toLowerCase();
  if (!["company","supplier","trader","admin"].includes(role)) return toast(tr("companyRequired"),true);
  const files = [...$("pFiles").files];
  if (files.length > 5) return toast(tr("maxImages"),true);
  const button = $("pSave"); button.disabled = true; button.textContent = "...";
  try {
    const accountId = currentAccount?.id || currentAccount?.user_id || currentUser.id;
    const urls = await uploadImages(files,currentUser.id);
    const payload = {
      account_id:accountId, company_id:accountId,
      stone_catalog_id:$("pStone").value || null,
      name:$("pName").value.trim(), name_ar:lang==="ar"?$("pName").value.trim():null,
      name_en:lang==="en"?$("pName").value.trim():null,
      price:$("pPrice").value?Number($("pPrice").value):null,
      currency:$("pCur").value,
      quantity:$("pQty").value?Number($("pQty").value):null,
      unit:$("pUnit").value, availability:$("pAvail").value,
      description:$("pDesc").value.trim(),
      image_urls:urls, image_url:urls[0] || null, status:"active", is_active:true
    };
    // First attempt supports the account_id schema; fallback supports older company_id schema.
    let result = await db.from(TABLES.products).insert(payload);
    if (result.error) {
      const legacy = {...payload}; delete legacy.account_id; delete legacy.name_ar; delete legacy.name_en;
      delete legacy.image_urls; delete legacy.is_active;
      result = await db.from(TABLES.products).insert(legacy);
    }
    if (result.error) throw result.error;
    $("prodForm").reset(); toast(tr("successProduct"));
    await loadData(); await renderMyProducts();
  } catch (err) {
    console.error(err); toast(tr("error")+(err.message || String(err)),true);
  } finally { button.disabled = false; button.textContent = tr("publish"); }
}
async function submitStoneSuggestion() {
  showDialog(tr("other"), `<form class="modal-form" id="suggestForm">
    <div class="fld"><label>${tr("otherName")}</label><input id="suggestName" required maxlength="120"></div>
    <div class="fld"><label>${tr("origin")}</label><input id="suggestOrigin" maxlength="100"></div>
    <div class="fld"><label>${tr("color")}</label><input id="suggestColor" maxlength="100"></div>
    <div class="fld"><label>${tr("details")}</label><textarea id="suggestDesc" rows="3"></textarea></div>
    <button class="btn" type="submit">${tr("sendReview")}</button>
  </form>`);
  $("suggestForm").addEventListener("submit", async e => {
    e.preventDefault();
    const payload = {name:$("suggestName").value.trim(),name_ar:lang==="ar"?$("suggestName").value.trim():null,name_en:lang==="en"?$("suggestName").value.trim():null,origin:$("suggestOrigin").value.trim(),color:$("suggestColor").value.trim(),description:$("suggestDesc").value.trim(),user_id:currentUser?.id || null,status:"pending"};
    const {error} = await db.from(TABLES.submissions).insert(payload);
    if (error) toast(tr("error")+error.message,true);
    else { closeDialog(); toast(tr("submitted")); }
  });
}

$("langBtn").addEventListener("click", () => setLanguage(lang==="ar"?"en":"ar"));
$("authBtn").addEventListener("click", async () => {
  if (currentUser) {
    const {error} = await db.auth.signOut();
    if (error) toast(tr("error")+error.message,true);
    else { currentUser=null; currentAccount=null; await refreshSession(); toast(tr("signOutDone")); }
  } else openAuth();
});
$("dlgX").addEventListener("click",closeDialog);
$("dlg").addEventListener("click",e => { if (e.target === $("dlg")) closeDialog(); });
$("heroSearch").addEventListener("submit",e => {
  e.preventDefault(); searchTerm=$("q").value.trim(); renderStones(); renderProducts(); renderCompanies();
  document.querySelector("#catalog").scrollIntoView({behavior:"smooth"});
});
$("fOrigin").addEventListener("change",renderStones);
$("fColor").addEventListener("change",renderStones);
$("otherBtn").addEventListener("click",submitStoneSuggestion);
$("prodForm").addEventListener("submit",publishProduct);
$("refreshMine").addEventListener("click",renderMyProducts);
$("menuBtn").addEventListener("click",()=>$("navLinks")?.classList.toggle("open"));
document.querySelector(".links").id = "navLinks";
document.querySelectorAll(".links a").forEach(a=>a.addEventListener("click",()=>$("navLinks").classList.remove("open")));
$("yr").textContent = new Date().getFullYear();

(async function init(){
  setLanguage(lang);
  if (!db) { toast("Could not initialize Supabase. Check the Supabase CDN connection.",true); return; }
  await refreshSession();
  db.auth.onAuthStateChange(async () => { await refreshSession(); });
  await loadData();
})();
