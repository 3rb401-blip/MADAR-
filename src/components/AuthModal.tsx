import { useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import type { FormEvent } from "react";
import { Chrome, Loader2, X, ShoppingBag, Store } from "lucide-react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

type Language = "AR" | "EN";
type AuthModalProps = {
  open: boolean;
  onClose: () => void;
  initialMode?: "login" | "register";
  language: Language;
  passwordRecovery?: boolean;
};

const copy = {
  AR: {
    title: "مرحبًا بك في MADAR",
    description: "سجّل دخولك أو أنشئ حسابك بأمان باستخدام حساب Google.",
    chooseRole: "هتستخدم مدار بصفتك إيه؟",
    buyer: "مشتري",
    trader: "تاجر",
    action: "المتابعة باستخدام Google",
    loading: "جارٍ تحويلك إلى Google...",
    note: "لن تحتاج إلى كلمة مرور جديدة. استخدم حساب Google الخاص بك.",
    terms: "بالمتابعة، أنت توافق على شروط استخدام منصة MADAR.",
    error: "تعذر بدء تسجيل الدخول باستخدام Google. حاول مرة أخرى.",
    setup: "إعداد تسجيل الدخول غير مكتمل. راجع إعداد Google في Supabase.",
    close: "إغلاق",
  },
  EN: {
    title: "Welcome to MADAR",
    description: "Sign in or create your account securely with Google.",
    chooseRole: "How will you use MADAR?",
    buyer: "Buyer",
    trader: "Trader",
    action: "Continue with Google",
    loading: "Redirecting to Google...",
    note: "No new password is needed. Use your Google account.",
    terms: "By continuing, you agree to MADAR's terms of use.",
    error: "Could not start Google sign-in. Please try again.",
    setup: "Google sign-in is not configured. Check the Google provider in Supabase.",
    close: "Close",
  },
};

export default function AuthModal({ open, onClose, language }: AuthModalProps) {
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"buyer" | "trader" | "">("");
  const [error, setError] = useState("");
  if (!open) return null;
  const t = copy[language];

  async function handleGoogleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!selectedRole) {
      setError(language === "AR" ? "اختر مشتري أو تاجر قبل المتابعة." : "Choose Buyer or Trader before continuing.");
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      setError(t.setup);
      return;
    }
    setLoading(true);
    try {
      try { window.localStorage.setItem("madar-pending-account-type", selectedRole); } catch { /* Role is required again during profile setup if storage is unavailable. */ }
      const isNative = Capacitor.isNativePlatform();
      const { data, error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: isNative ? "com.madar.marketplace://login-callback" : window.location.origin,
          // Handle navigation explicitly so the web flow cannot remain stuck
          // on the loading state if the SDK's automatic redirect is interrupted.
          skipBrowserRedirect: true,
          queryParams: { prompt: "select_account" },
        },
      });
      if (authError) throw authError;
      if (!data.url) throw new Error("Google OAuth URL was not returned.");
      if (isNative) {
        await Browser.open({ url: data.url });
      } else {
        window.location.assign(data.url);
      }
    } catch (signInError) {
      console.error("MADAR Google sign-in failed:", signInError);
      setError(t.error);
      setLoading(false);
    }
  }

  return (
    <div className="madar-auth-overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !loading) onClose();
    }}>
      <section className="madar-auth-modal madar-google-auth-modal" role="dialog" aria-modal="true" aria-labelledby="madar-auth-title" dir={language === "AR" ? "rtl" : "ltr"} lang={language.toLowerCase()}>
        <button type="button" className="madar-auth-close" onClick={onClose} disabled={loading} aria-label={t.close}>
          <X size={21} />
        </button>
        <div className="madar-auth-brand">MADAR</div>
        <p className="madar-auth-subtitle">{language === "AR" ? "إمبراطورية الأحجار" : "EMPIRE OF STONES"}</p>
        <h2 id="madar-auth-title">{t.title}</h2>
        <p className="madar-auth-description">{t.description}</p>
        <form className="madar-auth-form madar-google-auth-form" onSubmit={handleGoogleSignIn}>
          <fieldset className="madar-google-setup-roles" aria-label={language === "AR" ? "نوع الحساب" : "Account type"}>
            <legend>{language === "AR" ? "هتستخدم مدار بصفتك إيه؟" : "How will you use MADAR?"}</legend>
            <label className={selectedRole === "buyer" ? "selected" : ""}>
              <input type="radio" name="madar-account-type" value="buyer" checked={selectedRole === "buyer"} onChange={() => setSelectedRole("buyer")} disabled={loading} />
              <ShoppingBag size={19} /><span>{language === "AR" ? "مشتري" : "Buyer"}</span>
            </label>
            <label className={selectedRole === "trader" ? "selected" : ""}>
              <input type="radio" name="madar-account-type" value="trader" checked={selectedRole === "trader"} onChange={() => setSelectedRole("trader")} disabled={loading} />
              <Store size={19} /><span>{language === "AR" ? "تاجر" : "Trader"}</span>
            </label>
          </fieldset>
          <button type="submit" className="madar-google-signin-button" disabled={loading}>
            {loading ? <Loader2 className="madar-auth-spinner" size={20} /> : <Chrome size={21} />}
            <span>{loading ? t.loading : t.action}</span>
          </button>
          {error && <div className="madar-auth-error" role="alert">{error}</div>}
        </form>
        <p className="madar-google-auth-note">{t.note}</p>
        <p className="madar-auth-terms">{t.terms}</p>
      </section>
    </div>
  );
}
