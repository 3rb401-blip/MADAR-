
import { useState } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { X, Eye, EyeOff, Loader2 } from "lucide-react";

type AuthModalProps = {
  open: boolean;
  onClose: () => void;
  initialMode?: "login" | "register";
};

type AccountType = "buyer" | "trader" | "workshop" | "company";

const accountOptions: { value: AccountType; label: string }[] = [
  { value: "buyer", label: "مشتري" },
  { value: "trader", label: "تاجر" },
  { value: "workshop", label: "ورشة" },
  { value: "company", label: "شركة" },
];

export default function AuthModal({
  open,
  onClose,
  initialMode = "login",
}: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountTypes, setAccountTypes] = useState<AccountType[]>(["buyer"]);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (!open) return null;

  function switchMode(nextMode: "login" | "register") {
    setMode(nextMode);
    setError("");
    setMessage("");
  }

  function toggleAccount(type: AccountType) {
    setAccountTypes((current) => {
      if (current.includes(type)) {
        if (current.length === 1) return current;
        return current.filter((item) => item !== type);
      }
      return [...current, type];
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!isSupabaseConfigured || !supabase) {
      setError("الاتصال بقاعدة البيانات غير مضبوط. راجع إعدادات Supabase.");
      return;
    }

    if (password.length < 8) {
      setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل.");
      return;
    }

    if (mode === "register") {
      if (!fullName.trim()) {
        setError("اكتب الاسم بالكامل.");
        return;
      }

      if (accountTypes.length === 0) {
        setError("اختر نوع حساب واحدًا على الأقل.");
        return;
      }
    }

    setLoading(true);

    try {
      if (mode === "login") {
        const { error: authError } =
          await supabase.auth.signInWithPassword({
            email: email.trim().toLowerCase(),
            password,
          });

        if (authError) throw authError;

        setMessage("تم تسجيل الدخول بنجاح.");
        window.location.reload();
        return;
      }

      const { data, error: authError } =
        await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
              whatsapp: phone.trim(),
              account_types: accountTypes,
            },
          },
        });

      if (authError) throw authError;

      if (data.session) {
        setMessage("تم إنشاء الحساب بنجاح.");
        window.location.reload();
      } else {
        setMessage(
          "تم إرسال رسالة تأكيد إلى بريدك الإلكتروني. افتح الرسالة لتفعيل الحساب."
        );
      }
    } catch (err) {
      const authError = err as { message?: string };
      const rawMessage = authError.message || "";

      if (rawMessage.toLowerCase().includes("invalid login")) {
        setError("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
      } else if (rawMessage.toLowerCase().includes("already registered")) {
        setError("هذا البريد مسجل بالفعل. جرّب تسجيل الدخول.");
      } else if (rawMessage.toLowerCase().includes("password")) {
        setError("كلمة المرور غير مقبولة. استخدم 8 أحرف على الأقل.");
      } else if (rawMessage.toLowerCase().includes("email")) {
        setError("تعذر استخدام البريد الإلكتروني. راجعه وحاول مرة أخرى.");
      } else {
        setError(rawMessage || "حدث خطأ غير متوقع. حاول مرة أخرى.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordReset() {
    setError("");
    setMessage("");

    if (!supabase || !email.trim()) {
      setError("اكتب بريدك الإلكتروني أولًا.");
      return;
    }

    setLoading(true);

    try {
      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(
          email.trim().toLowerCase(),
          { redirectTo: window.location.origin }
        );

      if (resetError) throw resetError;
      setMessage("إذا كان البريد مسجلًا، فستصلك رسالة لاستعادة كلمة المرور.");
    } catch {
      setError("تعذر إرسال رسالة الاستعادة. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="madar-auth-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onClose();
      }}
    >
      <section
        className="madar-auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="madar-auth-title"
        dir="rtl"
      >
        <button
          type="button"
          className="madar-auth-close"
          onClick={onClose}
          disabled={loading}
          aria-label="إغلاق"
        >
          <X size={21} />
        </button>

        <div className="madar-auth-brand">MADAR</div>
        <p className="madar-auth-subtitle">عالم الأحجار</p>

        <h2 id="madar-auth-title">
          {mode === "login" ? "مرحبًا بعودتك" : "أنشئ حسابك في MADAR"}
        </h2>

        <p className="madar-auth-description">
          {mode === "login"
            ? "سجّل الدخول لمتابعة استخدام المنصة."
            : "اختر نوع نشاطك وابدأ رحلتك معنا."}
        </p>

        <div className="madar-auth-tabs">
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => switchMode("login")}
            disabled={loading}
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            className={mode === "register" ? "active" : ""}
            onClick={() => switchMode("register")}
            disabled={loading}
          >
            حساب جديد
          </button>
        </div>

        <form onSubmit={handleSubmit} className="madar-auth-form">
          {mode === "register" && (
            <>
              <label>
                الاسم بالكامل
                <input
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="اكتب اسمك"
                  required
                />
              </label>

              <label>
                رقم الهاتف
                <input
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="01xxxxxxxxx"
                />
              </label>

              <fieldset className="madar-account-options">
                <legend>نوع الحساب (يمكن اختيار أكثر من نوع)</legend>
                <div className="madar-account-grid">
                  {accountOptions.map((option) => (
                    <label
                      className={
                        accountTypes.includes(option.value) ? "selected" : ""
                      }
                      key={option.value}
                    >
                      <input
                        type="checkbox"
                        checked={accountTypes.includes(option.value)}
                        onChange={() => toggleAccount(option.value)}
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </>
          )}

          <label>
            البريد الإلكتروني
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              required
            />
          </label>

          <label>
            كلمة المرور
            <div className="madar-password-wrap">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="8 أحرف على الأقل"
                minLength={8}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </label>

          {mode === "login" && (
            <button
              type="button"
              className="madar-forgot-password"
              onClick={handlePasswordReset}
              disabled={loading}
            >
              نسيت كلمة المرور؟
            </button>
          )}

          {error && (
            <div className="madar-auth-error" role="alert">
              {error}
            </div>
          )}

          {message && (
            <div className="madar-auth-success" role="status">
              {message}
            </div>
          )}

          <button
            type="submit"
            className="madar-auth-submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="madar-auth-spinner" size={19} />
                جارٍ التنفيذ...
              </>
            ) : mode === "login" ? (
              "دخول إلى حسابي"
            ) : (
              "إنشاء الحساب"
            )}
          </button>
        </form>

        <p className="madar-auth-terms">
          بإنشاء الحساب، أنت توافق على شروط استخدام المنصة.
        </p>
      </section>
    </div>
  );
}
