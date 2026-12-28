import { useEffect, useState, type FormEvent } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { supabase } from "../lib/supabase";

type Language = "AR" | "EN";

const text = {
  AR: {
    eyebrow: "MADAR / استكمال الحساب",
    title: "أهلًا بك في مدار",
    description: "أكمل بياناتك الأساسية مرة واحدة للمتابعة.",
    name: "الاسم",
    namePlaceholder: "اكتب اسمك",
    phone: "رقم الهاتف",
    phonePlaceholder: "01xxxxxxxxx",
    chooseRole: "نوع الحساب",
    buyer: "مشتري",
    trader: "تاجر",
    submit: "حفظ ومتابعة",
    loading: "جارٍ حفظ بياناتك...",
    required: "اختر نوع الحساب واكتب اسمك ورقم هاتفك للمتابعة.",
    failed: "تعذر حفظ البيانات. حاول مرة أخرى.",
    privacy: "يُستخدم حساب Google لتسجيل الدخول، ونحتفظ ببريدك الإلكتروني لربط حسابك. لا تحتاج إلى كلمة مرور منفصلة.",
  },
  EN: {
    eyebrow: "MADAR / COMPLETE YOUR ACCOUNT",
    title: "Welcome to MADAR",
    description: "Add your basic details once to continue.",
    name: "Name",
    namePlaceholder: "Enter your name",
    phone: "Phone number",
    phonePlaceholder: "01xxxxxxxxx",
    chooseRole: "Account type",
    buyer: "Buyer",
    trader: "Trader",
    submit: "Save and continue",
    loading: "Saving your details...",
    required: "Choose an account type and enter your name and phone number to continue.",
    failed: "Could not save your details. Please try again.",
    privacy: "Google remains your sign-in method. Your email is kept to link your account. No separate password is needed.",
  },
};

export default function GoogleProfileSetup({ language, userId, onComplete }: {
  language: Language;
  userId: string;
  onComplete: () => void;
}) {
  const ar = language === "AR";
  const t = text[language];
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedRole, setSelectedRole] = useState<"buyer" | "trader" | "">(() => {
    try {
      const saved = window.localStorage.getItem("madar-pending-account-type");
      return saved === "buyer" || saved === "trader" ? saved : "";
    } catch { return ""; }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      const metadata = data.user?.user_metadata ?? {};
      setFullName(String(metadata.full_name || metadata.name || ""));
      setPhone(String(metadata.phone || ""));
    });
    return () => { active = false; };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const name = fullName.trim();
    const mobile = phone.trim();
    if (!name || !mobile || !selectedRole) {
      setError(t.required);
      return;
    }
    if (!supabase) {
      setError(t.failed);
      return;
    }

    setLoading(true);
    try {
      const { error: roleError } = await supabase.rpc("hf_set_accounts", {
        p_types: [selectedRole],
      });
      if (roleError) throw roleError;

      const { error: profileError } = await supabase.from("hf_profiles").upsert({
        user_id: userId,
        full_name: name,
        phone: mobile,
        whatsapp: mobile,
        onboarding_complete: true,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
      if (profileError) throw profileError;

      const { error: metadataError } = await supabase.auth.updateUser({
        data: {
          full_name: name,
          phone: mobile,
          whatsapp: mobile,
          onboarding_complete: true,
        },
      });
      if (metadataError) console.warn("MADAR profile metadata update:", metadataError.message);

      try { window.localStorage.removeItem("madar-pending-account-type"); } catch { /* Ignore unavailable storage. */ }
      onComplete();
    } catch (saveError) {
      console.error("MADAR Google profile completion failed:", saveError);
      setError(t.failed);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="madar-google-setup-overlay">
      <section className="madar-google-setup-card" dir={ar ? "rtl" : "ltr"} lang={language.toLowerCase()} role="dialog" aria-modal="true" aria-labelledby="madar-google-setup-title">
        <img className="madar-google-setup-mark" src="/madar-icon.svg?v=7" alt="MADAR" />
        <span className="madar-google-setup-eyebrow">{t.eyebrow}</span>
        <h1 id="madar-google-setup-title">{t.title}</h1>
        <p className="madar-google-setup-description">{t.description}</p>
        <form onSubmit={handleSubmit}>
          <fieldset className="madar-google-setup-roles">
            <legend>{t.chooseRole}</legend>
            <label className={selectedRole === "buyer" ? "selected" : ""}>
              <input type="radio" name="madar-profile-account-type" value="buyer" checked={selectedRole === "buyer"} onChange={() => setSelectedRole("buyer")} disabled={loading} required />
              <span>{t.buyer}</span>
            </label>
            <label className={selectedRole === "trader" ? "selected" : ""}>
              <input type="radio" name="madar-profile-account-type" value="trader" checked={selectedRole === "trader"} onChange={() => setSelectedRole("trader")} disabled={loading} />
              <span>{t.trader}</span>
            </label>
          </fieldset>
          <label>{t.name}<input value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder={t.namePlaceholder} autoComplete="name" maxLength={100} required /></label>
          <label>{t.phone}<input value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder={t.phonePlaceholder} maxLength={30} required /></label>
          {error && <p className="madar-google-setup-error" role="alert">{error}</p>}
          <button className="madar-google-setup-submit" type="submit" disabled={loading}>
            {loading ? <><Loader2 className="madar-auth-spinner" size={18} />{t.loading}</> : <><ShieldCheck size={18} />{t.submit}</>}
          </button>
        </form>
        <p className="madar-google-setup-privacy">{t.privacy}</p>
      </section>
    </div>
  );
}
