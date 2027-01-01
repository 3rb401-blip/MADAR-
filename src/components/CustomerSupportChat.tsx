import { useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Bot, ChevronDown, MessageCircle, Send, X } from "lucide-react";
import { supabase } from "../lib/supabase";

type Language = "AR" | "EN";
type Message = { role: "bot" | "user"; text: string };

type PublicOffer = { id: number; title: string; material_name: string | null; material_type: string | null; color: string | null; pattern: string | null; origin: string | null; grade: string | null; finish: string | null; dimensions: string | null; thickness_cm: number | string | null; price: number | string | null; currency: string | null; unit: string | null; quantity: number | string | null; availability: string | null; description: string | null; };

function normalizeSearchText(value: string): string {
  return value.toLocaleLowerCase().replace(/[أإآ]/g, "ا").replace(/[ًٌٍَُِّْـ]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

async function findRelevantOffers(message: string, language: Language): Promise<string> {
  if (!supabase) return "";
  const buyerIntent = /عايز|عاوزه|محتاج|محتاجه|بدور|ابحث|بحث عن|اشتري|شراء|سعر|بكام|عرض|رخام|جرانيت|كوارتز|حجر|marble|granite|quartz|stone|looking for|need to buy|price|offers?/i.test(message);
  if (!buyerIntent) return "";
  try {
    const { data, error } = await supabase.from("hf_listings").select("id,title,material_name,material_type,color,pattern,origin,grade,finish,dimensions,thickness_cm,price,currency,unit,quantity,availability,description").eq("status", "active").order("id", { ascending: false }).limit(180);
    if (error || !data?.length) return language === "AR" ? "لم يتم العثور على عروض منشورة ضمن أحدث 180 عرضًا تم فحصها." : "No published offers were found in the latest 180 listings checked.";
    const stopWords = new Set(["عايز","عاوزه","محتاج","محتاجه","بدور","ابحث","بحث","عن","من","في","على","الى","مع","سعر","بكام","كام","متر","شراء","اشتري","the","and","for","with","need","want","price","looking","buy","some"]);
    const terms = normalizeSearchText(message).split(/\s+/).filter((word) => word.length > 1 && !stopWords.has(word)).slice(0, 12);
    const ranked = (data as PublicOffer[]).map((offer) => {
      const searchable = normalizeSearchText([offer.title, offer.material_name, offer.material_type, offer.color, offer.pattern, offer.origin, offer.grade, offer.finish, offer.dimensions, offer.description].filter(Boolean).join(" "));
      const score = terms.reduce((total, term) => total + (searchable.includes(term) ? (term.length > 3 ? 2 : 1) : 0), 0);
      return { offer, score };
    }).filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 6);
    if (!ranked.length) return language === "AR" ? "تم فحص أحدث 180 عرضًا منشورًا ولم يظهر تطابق واضح مع كلمات الطلب. لا تقترح منتجات على أنها متاحة." : "The latest 180 active listings were checked, but no clear match was found. Do not claim that any product is available.";
    const matches = ranked.map(({ offer }) => ({ listing_id: offer.id, product_url: `/product/${offer.id}`, title: offer.title, material: offer.material_name || offer.material_type || null, color: offer.color, pattern: offer.pattern, origin: offer.origin, grade: offer.grade, finish: offer.finish, dimensions: offer.dimensions, thickness_cm: offer.thickness_cm, price: offer.price, currency: offer.currency, unit: offer.unit, quantity: offer.quantity, availability: offer.availability, description: offer.description?.slice(0, 220) || null }));
    return JSON.stringify({ source: "MADAR active listings", checked: data.length, matches });
  } catch {
    return language === "AR" ? "تعذر البحث في عروض قاعدة البيانات حاليًا. لا تخترع نتائج." : "The listing search is temporarily unavailable. Do not invent results.";
  }
}

function renderAssistantText(value: string, ar: boolean) {
  const parts = value.split(/(\\/product\\/\\d+)/g);
  return parts.map((part, index) => /^\\/product\\/\\d+$/.test(part)
    ? <a key={index} href={part} className="madar-assistant-product-link" style={{ display: "inline-flex", alignItems: "center", marginInline: 4, color: "var(--accent, #c7a45b)", fontWeight: 700, textDecoration: "underline" }}>{ar ? "فتح صفحة المنتج" : "Open product page"}</a>
    : <span key={index}>{part}</span>);
}

const topics = {
  AR: [
    { label: "مش عارف أسجل الدخول", key: "login" },
    { label: "حساب التاجر وإضافة إعلان", key: "trader" },
    { label: "مشكلة رفع الصور", key: "upload" },
    { label: "الكتالوج والعروض", key: "catalog" },
    { label: "التواصل مع التاجر", key: "contact" },
  ],
  EN: [
    { label: "Login problem", key: "login" },
    { label: "Trader account & listings", key: "trader" },
    { label: "Uploading photos", key: "upload" },
    { label: "Catalog & offers", key: "catalog" },
    { label: "Contact a trader", key: "contact" },
  ],
} as const;

export default function CustomerSupportChat({ language }: { language: Language }) {
  const ar = language === "AR";
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSending, setIsSending] = useState(false);
  const requestInFlight = useRef(false);
  const suggestions = useMemo(() => topics[language], [language]);

  async function submitMessage(userText: string) {
    const value = userText.trim();
    if (!value || requestInFlight.current) return;
    requestInFlight.current = true;
    setIsSending(true);
    const previousMessages = messages;
    setMessages((current) => [...current, { role: "user", text: value }]);
    const catalogContext = await findRelevantOffers(value, language);
    setDraft("");
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          language,
          message: value,
          catalogContext,
          history: previousMessages.slice(-8).map((message) => ({
            role: message.role === "bot" ? "assistant" : "user",
            content: message.text,
          })),
        }),
      });
      const raw = await response.text();
      let data: { answer?: unknown; error?: unknown } = {};
      if (!raw.trim()) {
        throw new Error(ar ? "خدمة المساعد رجّعت رد فاضي. جرّب تاني بعد لحظة." : "The assistant service returned an empty response. Please try again.");
      }
      try {
        data = JSON.parse(raw);
      } catch {
        throw new Error(ar ? "وصل رد غير مفهوم من خدمة المساعد. جرّب مرة تانية بعد لحظة." : "The assistant service returned an unreadable response. Please try again.");
      }
      if (!response.ok || typeof data.answer !== "string") {
        throw new Error(typeof data.error === "string" ? data.error : (ar ? "المساعد غير قادر على الرد حاليًا. يُرجى المحاولة مرة أخرى بعد قليل." : "The assistant is temporarily unavailable. Please try again shortly."));
      }
      const answer = data.answer;
      setMessages((current) => [...current, { role: "bot", text: answer }]);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "";
      const technical = /json|syntax|unexpected|failed to fetch|network|fetch/i.test(detail);
      const message = technical
        ? (ar ? "حصلت مشكلة مؤقتة في الاتصال بالمساعد. جرّب تبعت رسالتك تاني بعد لحظة." : "The assistant connection had a temporary problem. Please try again.")
        : (detail || (ar ? "حصلت مشكلة في الاتصال. جرّب تاني." : "Connection problem. Please try again."));
      setMessages((current) => [...current, { role: "bot", text: message }]);
    } finally {
      requestInFlight.current = false;
      setIsSending(false);
    }
  }

  function choose(key: string) {
    const topic = suggestions.find((item) => item.key === key);
    if (topic) void submitMessage(topic.label);
  }

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitMessage(draft);
  }

  function resetConversation() {
    if (requestInFlight.current) return;
    setMessages([]);
    setDraft("");
  }

  return (
    <div className={`madar-support ${ar ? "is-ar" : "is-en"}`} dir={ar ? "rtl" : "ltr"}>
      {open && <section className="madar-support-panel" style={{ width: "min(390px, calc(100vw - 24px))", maxHeight: "min(56dvh, 520px)", height: "auto", position: "fixed", insetInline: "14px", bottom: "calc(env(safe-area-inset-bottom, 0px) + 88px)", marginInline: "auto", display: "flex", flexDirection: "column", overflow: "hidden", zIndex: 10050 }} aria-label={ar ? "مساعد MADAR" : "MADAR smart support"} role="dialog" aria-modal="false">
        <header className="madar-support-header">
          <span className="madar-support-avatar"><Bot size={22} /></span>
          <span><strong>{ar ? "مساعد MADAR" : "MADAR Assistant"}</strong><small>{ar ? "مساعدة فورية للعملاء" : "Customer help desk"}</small></span>
          <button type="button" onClick={resetConversation} aria-label={ar ? "محادثة جديدة" : "New conversation"} title={ar ? "محادثة جديدة" : "New conversation"}><span>{ar ? "جديد" : "New"}</span></button>
          <button type="button" onClick={() => setOpen(false)} aria-label={ar ? "إغلاق" : "Close"}><ChevronDown size={21} /></button>
        </header>
        <div className="madar-support-messages" style={{ flex: "1 1 auto", minHeight: 0, maxHeight: "none", overflowY: "auto", overscrollBehavior: "contain" }} aria-live="polite" aria-relevant="additions">
          {messages.length === 0 ? <>
            <div className="madar-support-bubble bot">{ar ? "مرحبًا بحضرتك، أنا مساعد MADAR الرسمي. كيف يمكنني مساعدتك؟ يمكنك اختيار أحد الموضوعات أو كتابة استفسارك." : "Welcome to MADAR Support. How may I assist you? Please choose a topic or enter your question."}</div>
            <div className="madar-support-topics" style={{ display: "flex", flexWrap: "wrap", gap: 8, paddingBottom: 8 }}>{suggestions.map((topic) => <button type="button" key={topic.key} onClick={() => choose(topic.key)} style={{ maxWidth: "100%", whiteSpace: "normal" }}>{topic.label}</button>)}</div>
          </> : messages.map((message, index) => <div className={`madar-support-message ${message.role}`} key={index}>
            <div className={`madar-support-bubble ${message.role}`} style={{ overflowWrap: "anywhere" }}>{renderAssistantText(message.text, ar)}</div>
          </div>)}
          {isSending && <div className="madar-support-bubble bot" aria-live="polite">{ar ? "جارٍ إعداد الرد..." : "Preparing a response..."}</div>}
        </div>
        <form className="madar-support-form" onSubmit={send}>
          <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={ar ? "اكتب مشكلتك هنا..." : "Describe your problem..."} aria-label={ar ? "رسالتك" : "Your message"} />
          <button type="submit" disabled={!draft.trim() || isSending} aria-label={ar ? "إرسال" : "Send"}><Send size={19} /></button>
        </form>
        <small className="madar-support-note">{ar ? "مساعد MADAR — لا ترسل كلمات المرور أو رموز التحقق." : "MADAR support — never share passwords or verification codes."}</small>
      </section>}
      <button type="button" className="madar-support-launcher" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={ar ? (open ? "إغلاق مساعد MADAR" : "افتح مساعد MADAR") : (open ? "Close MADAR assistant" : "Open MADAR assistant")}>
        {open ? <X size={23} /> : <><MessageCircle size={21} /><span>{ar ? "هل تحتاج إلى مساعدة؟" : "Customer Support"}</span></>}
      </button>
    </div>
  );
}
