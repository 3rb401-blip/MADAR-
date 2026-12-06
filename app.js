/* =========================================================
   MADAR — bridge for app.js v2.2
   Temporary compatibility layer. Load it with `defer`
   BEFORE app.js. It is replaced when the multi-page build
   supersedes app.js. It does not modify app.js.

   What it does:
   1. Points the Supabase client at the MADAR project.
   2. Reads account roles from hf_account_roles.
   3. Saves registration roles in the database (RPC) after sign-in.
   4. Shows supplier phone/WhatsApp ONLY via the protected RPC.
   5. Keeps the "clear filter" button alive on language switch.
   6. Replaces the old brand name in visible text.
   ========================================================= */
(() => {
  "use strict";

  const SUPABASE_URL = "https://fzlwdujhsnlqsedhnmqt.supabase.co";
  const ROLE_TYPES = ["buyer", "trader", "company"];

  const lib = window.supabase;
  if (!lib || typeof lib.createClient !== "function") return;

  const isAr = () => document.documentElement.lang !== "en";
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[c]);

  const TXT = {
    ar: {
      title: "بيانات المورد", phone: "الهاتف", location: "الموقع",
      none: "لم يضف المورد بيانات تواصل بعد.",
      limit: "تجاوزت حد طلبات بيانات التواصل. حاول بعد قليل.",
      fail: "تعذر الوصول إلى بيانات التواصل.", supplier: "مورد"
    },
    en: {
      title: "Supplier details", phone: "Phone", location: "Location",
      none: "The supplier has not added contact details yet.",
      limit: "Too many contact requests. Please try again shortly.",
      fail: "Could not load contact details.", supplier: "Supplier"
    }
  };
  const tx = (k) => TXT[isAr() ? "ar" : "en"][k];

  /* ---- 1 + 2: client wrapper ---- */
  function wrapClient(db) {
    /* Never let the bridge break the site: on any failure, hand back the plain client. */
    try {
      const from = db.from.bind(db);
      db.from = (table) =>
        from(table === "hf_account_activities" ? "hf_account_roles" : table);
      window.madarDb = db;
      syncRolesAfterSignIn(db);
    } catch (err) {
      console.error("[MADAR] bridge could not wrap the client:", err);
    }
    return db;
  }

  window.supabase = Object.assign({}, lib, {
    createClient: (url, key, options) =>
      wrapClient(lib.createClient(SUPABASE_URL, key, options))
  });

  /* ---- 3: persist registration roles server-side ---- */
  function syncRolesAfterSignIn(db) {
    db.auth.onAuthStateChange((event, session) => {
      if (!session?.user || !["SIGNED_IN", "INITIAL_SESSION"].includes(event)) return;

      setTimeout(async () => {
        try {
          const user = session.user;
          const { data: existing } = await db
            .from("hf_account_roles").select("account_type").eq("user_id", user.id);
          if (existing && existing.length) return;

          const meta = user.user_metadata || {};
          const types = (Array.isArray(meta.account_types) ? meta.account_types : [])
            .filter((t) => ROLE_TYPES.includes(t));
          if (!types.length) return;

          const { error } = await db.rpc("hf_set_accounts", { p_types: types });
          if (error) throw error;

          await db.from("hf_profiles").upsert({
            user_id: user.id,
            full_name: meta.full_name || null,
            phone: meta.phone || null
          });

          const phone = String(meta.phone || "").replace(/[^\d+]/g, "");
          const isSupplier = types.includes("trader") || types.includes("company");
          if (isSupplier && /^[+0-9]{7,16}$/.test(phone)) {
            await db.from("hf_seller_contacts")
              .upsert({ user_id: user.id, phone, whatsapp: phone });
          }
        } catch (err) {
          console.error("[MADAR] role sync failed:", err);
        }
      }, 0);
    });
  }

  /* ---- 4: protected supplier contact ---- */
  function openModal(html) {
    const modal = document.getElementById("modal");
    const body = document.getElementById("modalBody");
    if (!modal || !body) return;
    body.innerHTML = html;
    modal.hidden = false;
    modal.classList.add("active");
    document.body.classList.add("modal-open");
  }

  document.addEventListener("click", async (event) => {
    const button = event.target.closest(".contact-supplier-btn");
    if (!button) return;

    event.stopImmediatePropagation();

    const db = window.madarDb;
    if (!db) return;

    const { data: { session } } = await db.auth.getSession();
    if (!session) {
      document.getElementById("loginBtn")?.click();
      return;
    }

    const sellerId = button.dataset.sellerId;
    openModal(`<div class="form-container"><h2 id="modalTitle">${esc(tx("title"))}</h2><p>…</p></div>`);

    try {
      const [contact, profile] = await Promise.all([
        db.rpc("hf_get_seller_contact", { p_seller: sellerId }),
        db.from("hf_business_profiles")
          .select("business_name,business_type,description,city,governorate")
          .eq("user_id", sellerId).limit(1)
      ]);
      if (contact.error) throw contact.error;

      const biz = (profile.data || [])[0] || {};
      const row = (contact.data || [])[0] || {};
      const phone = row.phone || "";
      const wa = String(row.whatsapp || "").replace(/\D/g, "");
      const place = [biz.city, biz.governorate].filter(Boolean).join(" - ");

      openModal(`
        <div class="form-container">
          <h2 id="modalTitle">${esc(biz.business_name || tx("supplier"))}</h2>
          ${biz.description ? `<p>${esc(biz.description)}</p>` : ""}
          ${place ? `<p>${esc(tx("location"))}: ${esc(place)}</p>` : ""}
          ${phone ? `<p>${esc(tx("phone"))}: <a href="tel:${esc(phone.replace(/[^\d+]/g, ""))}">${esc(phone)}</a></p>` : ""}
          ${wa ? `<a class="btn btn-primary whatsapp-contact" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ""}
          ${!phone && !wa ? `<p class="muted">${esc(tx("none"))}</p>` : ""}
        </div>`);
    } catch (err) {
      console.error("[MADAR] supplier contact failed:", err);
      const message = /too many/i.test(err?.message || "") ? tx("limit") : tx("fail");
      openModal(`<div class="form-container"><h2 id="modalTitle">${esc(tx("title"))}</h2><p>${esc(message)}</p></div>`);
    }
  }, true);

  /* ---- 5 + 6: DOM-level fixes (run once the DOM exists) ---- */
  function protectClearFilterLabel() {
    const label = document.getElementById("selectedStoneLabel");
    const span = label?.querySelector("span");
    if (!label || !span) return;

    Object.defineProperty(label, "textContent", {
      configurable: true,
      get: () => span.textContent,
      set: (value) => {
        span.textContent = value;
        label.hidden = /^(كل العروض المتاحة|All Available Offers)$/.test(String(value).trim());
      }
    });
  }

  const rebrand = (text) =>
    text.replace(/HAJAR\s*FUSION/gi, "MADAR").replace(/هاجر\s*فيوجن/g, "مدار");

  function scrub(root) {
    if (root.nodeType === 3) {
      const next = rebrand(root.nodeValue);
      if (next !== root.nodeValue) root.nodeValue = next;
      return;
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const next = rebrand(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
    }
  }

  function start() {
    protectClearFilterLabel();
    scrub(document.body);
    new MutationObserver((mutations) => {
      mutations.forEach((m) => m.addedNodes.forEach((n) => {
        if (n.nodeType === 1 || n.nodeType === 3) scrub(n);
      }));
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
