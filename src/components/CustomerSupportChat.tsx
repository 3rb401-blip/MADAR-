import { useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Bot, ChevronDown, MessageCircle, Send, X } from "lucide-react";

type Language = "AR" | "EN";
type Message = { role: "bot" | "user"; text: string; link?: { label: string; href: string } };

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

const topicAnswers: Record<string, { ar: string; en: string; link?: { ar: string; en: string; href: string } }> = {
  login: {
    ar: "للدخول إلى MADAR اضغط «تسجيل الدخول» ثم اختر المتابعة بحساب Google. استخدم نفس حساب Google الذي سجلت به أول مرة. لو ظهرت لك صفحة إكمال البيانات، املأ الاسم والبيانات المطلوبة ثم احفظ. لو ظهرت رسالة خطأ، ابعت نصها هنا من غير أي كلمة مرور أو رمز تحقق.",
    en: "To sign in to MADAR, choose Sign in and continue with Google. Use the same Google account you registered with. If profile completion appears, fill in the requested details and save. If you see an error, send its text here—never share a password or verification code.",
  },
  trader: {
    ar: "لو أنت تاجر، سجّل الدخول بنفس حساب Google المرتبط بحسابك. بعد الدخول افتح حسابك ثم مساحة التاجر لإضافة إعلان أو إدارة منتجاتك. لو مساحة التاجر مش ظاهرة، ابعتلي وصف اللي بيظهر عندك أو صورة للمشكلة.",
    en: "Sign in with the Google account linked to your trader profile. Open your account and then the trader workspace to add or manage listings. If the workspace is missing, describe what you see or share a screenshot.",
    link: { ar: "فتح مساحة التاجر", en: "Open trader workspace", href: "/dashboard" },
  },
  upload: {
    ar: "لو الصورة مش بترتفع، جرّب صورة تانية بصيغة JPG أو PNG أو WebP، وتأكد إن اتصال الإنترنت ثابت وإنك سمحت للمتصفح بالوصول للصور. لو المشكلة مستمرة، ابعت نص رسالة الخطأ ونوع جهازك.",
    en: "If a photo will not upload, try another JPG, PNG, or WebP image, check your connection, and make sure the browser can access your photos. If it still fails, send the error text and your device type.",
  },
  catalog: {
    ar: "تقدر تتصفح المنتجات والخامات من السوق، وتفتح أي منتج لمشاهدة تفاصيله وبيانات التاجر. لو بتدور على خامة معينة، اكتب اسمها أو لونها أو نوعها في البحث.",
    en: "Browse products and materials in the marketplace, then open a listing to see its details and trader information. Search by material name, color, or type.",
    link: { ar: "فتح السوق", en: "Open marketplace", href: "/market" },
  },
  contact: {
    ar: "افتح صفحة المنتج أو ملف التاجر، واستخدم أزرار الاتصال أو واتساب الظاهرة هناك إذا كانت متاحة. لو بيانات التواصل مش ظاهرة، ابعت رابط المنتج أو اسم التاجر.",
    en: "Open the product or trader profile and use the call or WhatsApp options shown there, when available. If contact details are missing, send the product link or trader name.",
    link: { ar: "تصفح السوق", en: "Browse marketplace", href: "/market" },
  },
  default: {
    ar: "أقدر أساعدك في تسجيل الدخول بحساب Google، حساب التاجر، إضافة المنتجات، رفع الصور، والبحث والتواصل مع التجار. اختار موضوع من الأزرار أو اكتب المشكلة بالتفصيل، وهرد عليك بالخطوات المناسبة.",
    en: "I can help with Google sign-in, trader accounts, listings, photo uploads, marketplace search, and contacting traders. Choose a topic or describe the issue and I’ll guide you through it.",
  },
};

function normalizeArabic(value: string) {
  return value.toLowerCase().replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[ًٌٍَُِّْـ]/g, "").trim();
}

function classifyMessage(value: string): string {
  const text = normalizeArabic(value);
  if (/دخول|تسجيل|جوجل|جوجل|google|login|sign.?in|حساب/.test(text)) return "login";
  if (/تاجر|اعلان|اعلان|منتج|منتجات|مساحه|لوحه|trader|listing|dashboard|offer/.test(text)) return "trader";
  if (/رفع|صوره|صور|تحميل|upload|image|photo/.test(text)) return "upload";
  if (/كتالوج|خامه|خامات|رخام|جرانيت|كوارتز|سوق|catalog|material|marble|granite/.test(text)) return "catalog";
  if (/واتساب|واتس|تواصل|بائع|مورد|اتصال|seller|supplier|contact/.test(text)) return "contact";
  return "default";
}

function makeAnswer(key: string, ar: boolean): Message {
  const answer = topicAnswers[key] || topicAnswers.default;
  return {
    role: "bot",
    text: ar ? answer.ar : answer.en,
    ...(answer.link ? { link: { label: ar ? answer.link.ar : answer.link.en, href: answer.link.href } } : {}),
  };
}

export default function CustomerSupportChat({ language }: { language: Language }) {
  const ar = language === "AR";
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const lastActionAt = useRef(0);
  const lastTopic = useRef<string>("default");
  const suggestions = useMemo(() => topics[language], [language]);

  function appendExchange(userText: string, key: string) {
    const now = Date.now();
    if (now - lastActionAt.current < 450) return;
    lastActionAt.current = now;
    lastTopic.current = key;
    const followUp = /^(لا|لأ|لا برضه|لا برضو|لسه|لسه لا|مشتغلش|ما اشتغلش|برضه لا|نفس المشكلة|مش نافع|no|still not|doesn.t work)/i.test(normalizeArabic(userText));
    const reply: Message = followUp && lastTopic.current === "login"
      ? { role: "bot", text: ar ? "تمام، خلّينا نحدد مكان المشكلة بدل ما أكرر نفس الخطوات. إيه اللي بيحصل بالضبط؟ هل زر «تسجيل الدخول بحساب Google» مش ظاهر، ولا بتختار حساب Google وبيرجعك للصفحة كضيف، ولا بتظهر رسالة خطأ؟ اكتبلي اللي بيظهر أو ابعت صورة للشاشة، من غير كلمة مرور أو رمز تحقق." : "Let’s pinpoint where sign-in fails. Is the Google sign-in button missing, do you choose an account but return as a guest, or do you see an error? Tell me what appears or share a screenshot—never send a password or verification code." }
      : followUp
        ? { role: "bot", text: ar ? "فاهمك. قولي إيه اللي ظهر بعد آخر خطوة عملتها؟ اكتب نص رسالة الخطأ أو ابعت صورة، وأنا هكمل معاك من نفس النقطة." : "Got it. What happened after the last step? Send the error text or a screenshot and I’ll continue from there." }
        : makeAnswer(key, ar);
    setMessages((current) => [...current, { role: "user", text: userText }, reply]);
  }

  function choose(key: string) {
    const topic = suggestions.find((item) => item.key === key);
    if (!topic) return;
    appendExchange(topic.label, key);
  }

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return;
    appendExchange(value, classifyMessage(value));
    setDraft("");
  }

  function resetConversation() {
    setMessages([]);
    lastTopic.current = "default";
    lastActionAt.current = 0;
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
            <div className="madar-support-bubble bot">{ar ? "أهلاً بيك! أنا مساعد MADAR. اختار المشكلة من الأزرار أو اكتب سؤالك، وهساعدك خطوة بخطوة." : "Welcome to MADAR support. Choose a topic or type your question and I’ll guide you step by step."}</div>
            <div className="madar-support-topics" style={{ display: "flex", flexWrap: "wrap", gap: 8, paddingBottom: 8 }}>{suggestions.map((topic) => <button type="button" key={topic.key} onClick={() => choose(topic.key)} style={{ maxWidth: "100%", whiteSpace: "normal" }}>{topic.label}</button>)}</div>
          </> : messages.map((message, index) => <div className={`madar-support-message ${message.role}`} key={index}>
            <div className={`madar-support-bubble ${message.role}`} style={{ overflowWrap: "anywhere" }}>{message.text}</div>
            {message.link && <a className="madar-support-link" href={message.link.href}>{message.link.label}</a>}
          </div>)}
        </div>
        <form className="madar-support-form" onSubmit={send}>
          <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={ar ? "اكتب مشكلتك هنا..." : "Describe your problem..."} aria-label={ar ? "رسالتك" : "Your message"} />
          <button type="submit" disabled={!draft.trim()} aria-label={ar ? "إرسال" : "Send"}><Send size={19} /></button>
        </form>
        <small className="madar-support-note">{ar ? "مساعد MADAR — لا ترسل كلمات المرور أو رموز التحقق." : "MADAR support — never share passwords or verification codes."}</small>
      </section>}
      <button type="button" className="madar-support-launcher" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={ar ? (open ? "إغلاق مساعد MADAR" : "افتح مساعد MADAR") : (open ? "Close MADAR assistant" : "Open MADAR assistant")}>
        {open ? <X size={23} /> : <><MessageCircle size={21} /><span>{ar ? "محتاج مساعدة؟" : "Need help?"}</span></>}
      </button>
    </div>
  );
}
