import { useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Bot, ChevronDown, MessageCircle, Send, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

type Language = "AR" | "EN";
type Message = { role: "bot" | "user"; text: string };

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
    setDraft("");
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          language,
          message: value,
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
        throw new Error(typeof data.error === "string" ? data.error : (ar ? "المساعد مش قادر يرد حالياً." : "The assistant is temporarily unavailable."));
      }
      setMessages((current) => [...current, { role: "bot", text: data.answer }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : (ar ? "حصلت مشكلة في الاتصال. جرّب تاني." : "Connection problem. Please try again.");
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
      <AnimatePresence>{open && <motion.section initial={{ opacity: 0, y: 18, scale: 0.97, transformOrigin: "bottom center" }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }} className="madar-support-panel" style={{ width: "min(390px, calc(100vw - 24px))", maxHeight: "min(56dvh, 520px)", height: "auto", position: "fixed", insetInline: "14px", bottom: "calc(env(safe-area-inset-bottom, 0px) + 88px)", marginInline: "auto", display: "flex", flexDirection: "column", overflow: "hidden", zIndex: 10050 }} aria-label={ar ? "مساعد MADAR" : "MADAR smart support"} role="dialog" aria-modal="false">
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
          </div>)}
          {isSending && <div className="madar-support-bubble bot" aria-live="polite">{ar ? "مساعد MADAR بيكتب..." : "MADAR is typing..."}</div>}
        </div>
        <form className="madar-support-form" onSubmit={send}>
          <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={ar ? "اكتب مشكلتك هنا..." : "Describe your problem..."} aria-label={ar ? "رسالتك" : "Your message"} />
          <button type="submit" disabled={!draft.trim() || isSending} aria-label={ar ? "إرسال" : "Send"}><Send size={19} /></button>
        </form>
        <small className="madar-support-note">{ar ? "مساعد MADAR — لا ترسل كلمات المرور أو رموز التحقق." : "MADAR support — never share passwords or verification codes."}</small>
      </motion.section>}</AnimatePresence>
      <motion.button type="button" whileTap={{ scale: 0.94 }} className="madar-support-launcher" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={ar ? (open ? "إغلاق مساعد MADAR" : "افتح مساعد MADAR") : (open ? "Close MADAR assistant" : "Open MADAR assistant")}>
        {open ? <X size={23} /> : <><MessageCircle size={21} /><span>{ar ? "محتاج مساعدة؟" : "Need help?"}</span></>}
      </motion.button>
    </div>
  );
}
