import { useEffect, useState, type FormEvent } from "react";
import { Building2, Loader2, ShieldCheck, UserRound } from "lucide-react";
import { supabase } from "../lib/supabase";

type Language = "AR" | "EN";
type AccountType = "buyer" | "trader";

const text = {
  AR: {
    eyebrow: "MADAR / استكمال الحساب",
    title: "أهلًا بك في مدار",
    description: "قبل الدخول، أكمل بيانات حسابك مرة واحدة.",
    name: "الاسم بالكامل",
    phone: "رقم الهاتف",
    role: "كيف ستستخدم MADAR؟",
    buyer: "مشتري",
    trader: "تاجر",
    business: "اسم النشاط التجاري",
    businessPlaceholder: "اسم المعرض أو الشركة",
    submit: "حفظ ومتابعة",
    loading: "جارٍ حفظ بياناتك...",
    required: "اكتب اسمك ورقم هاتفك واختر نوع الحساب.",
    businessRequired: "اكتب اسم النشاط التجاري لحساب التاجر.",
    failed: "تعذر حفظ البيانات. حاول مرة أخرى.",
    privacy: "بياناتك محفوظة داخل حسابك، ولن نطلب منك إنشاء كلمة مرور منفصلة.",
  },
  EN: {
    eyebrow: "MADAR / COMPLETE YOUR ACCOUNT",
    title: "Welcome to MADAR",
    description: "Complete your account details once before continuing.",
    name: "Full name",
    phone: "Phone number",
    role: "How will you use MADAR?",
    buyer: "Buyer",
    trader: "Trader",
    business: "Business name",
    businessPlaceholder: "Showroom or company name",
    submit: "Save and continue",
    loading: "Saving your details...",
    required: "Enter your name and phone number, then choose an account type.",
    businessRequired: "Enter your business name for a trader account.",
    failed: "Could not save your details. Please try again.",
    privacy: "Your details stay with your account. You do not need a separate password.",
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
  const [accountType, setAccountType] = useState<AccountType>("buyer");
  const [businessName, setBusinessName] = useState("");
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
    if (!name || !mobile) {
      setError(t.required);
      return;
    }
    if (accountType === "trader" && !businessName.trim()) {
      setError(t.businessRequired);
      return;
    }
    if (!supabase) {
      setError(t.failed);
      return;
    }

    setLoading(true);
    try {
      const { error: profileError } = await supabase.from("hf_profiles").upsert({
        user_id: userId,
        full_name: name,
        phone: mobile,
        whatsapp: mobile,
        onboarding_complete: true,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
      if (profileError) throw profileError;

      const { error: rolesError } = await supabase.rpc("hf_set_accounts", {
        p_types: [accountType],
      });
      if (rolesError) throw rolesError;

      if (accountType === "trader") {
        const { error: businessError } = await supabase.from("hf_business_profiles").upsert({
          user_id: userId,
          business_name: businessName.trim(),
          business_type: "trader",
          country: "Egypt",
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id,business_type" });
        if (businessError) throw businessError;
      }

      const { error: metadataError } = await supabase.auth.updateUser({
        data: {
          full_name: name,
          phone: mobile,
          whatsapp: mobile,
          account_types: [accountType],
          role: accountType === "trader" ? "merchant" : "buyer",
          onboarding_complete: true,
        },
      });
      if (metadataError) console.warn("MADAR profile metadata update:", metadataError.message);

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
        <div className="madar-google-setup-mark">M</div>
        <span className="madar-google-setup-eyebrow">{t.eyebrow}</span>
        <h1 id="madar-google-setup-title">{t.title}</h1>
        <p className="madar-google-setup-description">{t.description}</p>
        <form onSubmit={handleSubmit}>
          <label>{t.name}<input value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" maxLength={100} required /></label>
          <label>{t.phone}<input value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" autoComplete="tel" maxLength={30} required /></label>
          <fieldset className="madar-google-setup-roles">
            <legend>{t.role}</legend>
            <label className={accountType === "buyer" ? "selected" : ""}>
              <input type="radio" name="madar-account-type" value="buyer" checked={accountType === "buyer"} onChange={() => setAccountType("buyer")} />
              <UserRound size={19} /><span>{t.buyer}</span>
            </label>
            <label className={accountType === "trader" ? "selected" : ""}>
              <input type="radio" name="madar-account-type" value="trader" checked={accountType === "trader"} onChange={() => setAccountType("trader")} />
              <Building2 size={19} /><span>{t.trader}</span>
            </label>
          </fieldset>
          {accountType === "trader" && <label>{t.business}<input value={businessName} onChange={(event) => setBusinessName(event.target.value)} maxLength={140} placeholder={t.businessPlaceholder} required /></label>}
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
