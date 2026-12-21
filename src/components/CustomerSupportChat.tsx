import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Bot, ChevronDown, MessageCircle, Send, X } from "lucide-react";

type Language = "AR" | "EN";
type Message = { role: "bot" | "user"; text: string; link?: { label: string; href: string } };

const topics = {
  AR: [
    { label: "مشكلة تسجيل الدخول", key: "login" },
    { label: "حساب التاجر وإضافة إعلان", key: "trader" },
    { label: "رفع صور الخامات", key: "upload" },
    { label: "الكتالوج والعروض", key: "catalog" },
    { label: "التواصل مع البائع", key: "contact" },
  ],
  EN: [
    { label: "Login problem", key: "login" },
    { label: "Trader account & listings", key: "trader" },
    { label: "Uploading material photos", key: "upload" },
    { label: "Catalog & offers", key: "catalog" },
    { label: "Contact a seller", key: "contact" },
  ],
};

function classifyMessage(value: string): string {
  const text = value.toLowerCase();
  if (/دخول|تسجيل|كلمه المرور|كلمة المرور|باسورد|password|login|sign.?in/.test(text)) return "login";
  if (/تاجر|تاجِر|اعلان|إعلان|عرض|لوحة|حسابي|trader|listing|dashboard|offer/.test(text)) return "trader";
  if (/رفع|صورة|صور|تصوير|تحميل|upload|image|photo/.test(text)) return "upload";
  if (/كتالوج|خامة|خامات|رخام|جرانيت|كوارتز|catalog|material|marble|granite/.test(text)) return "catalog";
  if (/واتساب|واتس|تواصل|بائع|مورد|seller|supplier|contact/.test(text)) return "contact";
  return "default";
}

function getAnswer(key: string, ar: boolean): Message {
  const answers: Record<string, Message> = ar ? {
    login: { role: "bot", text: "لو مش قادر تسجل الدخول، تأكد من البريد الإلكتروني وكلمة المرور، واستخدم خيار استعادة كلمة المرور. لو المشكلة مستمرة، اكتب تفاصيل الخطأ هنا." },
    trader: { role: "bot", text: "لو حسابك تاجر، افتح لوحة التاجر من أيقونة الحساب، ثم اختر «إعلانات الخامات» واضغط «إضافة إعلان». لو لوحة التاجر مش ظاهرة، سجّل خروج وادخل بنفس الحساب الذي أنشأت به حساب التاجر." , link: { label: "فتح لوحة التاجر", href: "/dashboard" } },
    upload: { role: "bot", text: "ارفع صور JPG أو PNG أو WebP أو AVIF، بحد أقصى 10 ميجابايت للصورة. لو الرفع فشل، جرّب صورة أصغر وتأكد من اتصال الإنترنت، ثم أرسل رسالة الخطأ هنا." },
    catalog: { role: "bot", text: "تقدر تتصفح كتالوج الخامات من صفحة الكتالوج، وتشوف عروض التجار المنشورة في سوق العروض. العروض الجديدة قد تحتاج مراجعة قبل ظهورها." , link: { label: "فتح الكتالوج", href: "/catalog" } },
    contact: { role: "bot", text: "افتح العرض المطلوب واضغط زر التواصل الموجود في صفحة التاجر أو العرض. لو زر التواصل غير ظاهر، اكتب اسم العرض أو المشكلة هنا." , link: { label: "تصفح العروض", href: "/market" } },
    default: { role: "bot", text: "أنا مساعد MADAR. أقدر أساعدك في تسجيل الدخول، حساب التاجر، إضافة الإعلانات، رفع الصور، والكتالوج. اختار موضوع من الأزرار أو اكتب مشكلتك بالتفصيل." },
  } : {
    login: { role: "bot", text: "Check your email and password, then use the password recovery option if needed. If the issue continues, describe the error here." },
    trader: { role: "bot", text: "Open your account dashboard, choose Material Listings, then Add Listing. If the trader dashboard is missing, sign out and sign back in with the account registered as a trader.", link: { label: "Open trader dashboard", href: "/dashboard" } },
    upload: { role: "bot", text: "Upload JPG, PNG, WebP, or AVIF images up to 10 MB each. If an upload fails, try a smaller image and check your connection, then share the error message here." },
    catalog: { role: "bot", text: "Browse material types in the catalog and published trader offers in the marketplace. New offers may require review before appearing.", link: { label: "Open catalog", href: "/catalog" } },
    contact: { role: "bot", text: "Open the listing or trader profile and use its contact option. If it is missing, tell me which listing you are viewing.", link: { label: "Browse offers", href: "/market" } },
    default: { role: "bot", text: "I’m MADAR’s smart assistant. I can help with login, trader accounts, listings, image uploads, and the catalog. Choose a topic or describe your problem." },
  };
  return answers[key] || answers.default;
}

export default function CustomerSupportChat({ language }: { language: Language }) {
  const ar = language === "AR";
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);\n  const [sending, setSending] = useState(false);
  const suggestions = useMemo(() => topics[language], [language]);

  function choose(key: string) {
    setMessages((current) => [...current, getAnswer(key, ar)]);
  }

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return;
    setMessages((current) => [...current, { role: "user", text: value }, getAnswer(classifyMessage(value), ar)]);
    setDraft("");
  }

  return (
    <div className={`madar-support ${ar ? "is-ar" : "is-en"}`} dir={ar ? "rtl" : "ltr"}>
      {open && <section className="madar-support-panel" aria-label={ar ? "مساعد MADAR" : "MADAR smart support"}>
        <header className="madar-support-header">
          <span className="madar-support-avatar"><Bot size={22} /></span>
          <span><strong>{ar ? "مساعد MADAR" : "MADAR Assistant"}</strong><small>{ar ? "مساعدة فورية للعملاء" : "Customer help desk"}</small></span>
          <button type="button" onClick={() => setOpen(false)} aria-label={ar ? "إغلاق" : "Close"}><ChevronDown size={20} /></button>
        </header>
        <div className="madar-support-messages" aria-live="polite">
          <div className="madar-support-bubble bot">{ar ? "أهلاً بيك! أنا مساعد MADAR الذكي. اختار موضوع أو اكتب سؤالك عن المنصة." : "Welcome! I’m MADAR’s smart assistant. Choose a topic or type your MADAR question."}</div>
          {messages.map((message, index) => <div className={`madar-support-message ${message.role}`} key={index}>
            <div className={`madar-support-bubble ${message.role}`}>{message.text}</div>
            {message.link && <a className="madar-support-link" href={message.link.href}>{message.link.label}</a>}
          </div>)}
          {messages.length === 0 && <div className="madar-support-topics">{suggestions.map((topic) => <button type="button" key={topic.key} onClick={() => choose(topic.key)}>{topic.label}</button>)}</div>}
        </div>
        <form className="madar-support-form" onSubmit={send}>
          <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={ar ? "اكتب مشكلتك هنا..." : "Describe your problem..."} aria-label={ar ? "رسالتك" : "Your message"} />
          <button type="submit" disabled={!draft.trim() || sending} aria-label={ar ? "إرسال" : "Send"}><Send size={18} /></button>
        </form>
        <small className="madar-support-note">{sending ? (ar ? "المساعد بيفكر..." : "Assistant is thinking...") : (ar ? "مساعد MADAR الذكي — لا ترسل كلمات المرور أو رموز التحقق." : "MADAR Smart Assistant — never share passwords or verification codes.")}</small>
      </section>}
      <button type="button" className="madar-support-launcher" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={ar ? "افتح مساعد MADAR" : "Open MADAR assistant"}>
        {open ? <X size={22} /> : <><MessageCircle size={21} /><span>{ar ? "محتاج مساعدة؟" : "Need help?"}</span></>}
      </button>
    </div>
  );
}
