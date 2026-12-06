
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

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

const accountLabels: Record<AccountType, string> = {
  buyer: "مشتري",
  trader: "تاجر",
  workshop: "ورشة",
  company: "شركة",
};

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

  const [activities, setActivities] = useState<
    Record<AccountType, string>
  >({
    buyer: "",
    trader: "",
    workshop: "",
    company: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError("");
      setMessage("");
    }
  }, [open, initialMode]);

  if (!open) return null;

  function switchMode(nextMode: "login" | "register") {
    setMode(nextMode);
    setError("");
    setMessage("");
    setPassword("");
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

  function updateActivity(type: AccountType, value: string) {
    setActivities((current) => ({
      ...current,
      [type]: value,
    }));
  }

  function getActivities(): Record<AccountType, string[]> {
    return Object.fromEntries(
      accountOptions.map(({ value }) => [
        value,
        accountTypes.includes(value)
          ? activities[value]
              .split(/[,،\n]/)
              .map((item) => item.trim())
              .filter(Boolean)
          : [],
      ])
    ) as Record<AccountType, string[]>;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!isSupabaseConfigured || !supabase) {
      setError("الاتصال بقاعدة البيانات غير مضبوط. راجع إعدادات Supabase.");
      return;
    }

    if (!email.trim()) {
      setError("اكتب بريدك الإلكتروني.");
      return;
    }

    if (!password) {
      setError("اكتب كلمة المرور.");
      return;
    }

    if (mode === "register") {
      if (password.length < 8) {
        setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل.");
        return;
      }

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
      const normalizedEmail = email.trim().toLowerCase();

      if (mode === "login") {
        const { error: authError } =
          await supabase.auth.signInWithPassword({
            email: normalizedEmail,
            password,
          });

        if (authError) throw authError;

        onClose();
        window.location.reload();
        return;
      }

      // النوع الأساسي للتوافق مع جدول profiles القديم.
      const primaryAccount = accountTypes[0] ?? "buyer";

      const legacyRole =
        primaryAccount === "trader"
          ? "merchant"
          : primaryAccount === "company"
            ? "company"
            : "buyer";

      const { data, error: authError } =
        await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
              whatsapp: phone.trim(),

              // أنواع الحسابات المختارة.
              account_types: accountTypes,

              // الأنشطة التابعة لكل نوع حساب.
              activities: getActivities(),

              // بيانات التوافق مع نظام profiles القديم.
              role: legacyRole,
              sub_role: accountTypes
                .map((type) => accountLabels[type])
                .join("، "),
            },
          },
        });

      if (authError) throw authError;

      if (data.session) {
        setMessage("تم إنشاء الحساب بنجاح.");
        onClose();
        window.location.reload();
        return;
      }

      setMessage(
        "تم إنشاء الحساب. راجع بريدك الإلكتروني واضغط على رابط التأكيد لتفعيل الحساب."
      );
    } catch (err) {
      const authError = err as { message?: string };
      const rawMessage = authError.message || "";
      const normalizedMessage = rawMessage.toLowerCase();

      if (
        normalizedMessage.includes("invalid login") ||
        normalizedMessage.includes("invalid_credentials")
      ) {
        setError("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
      } else if (
        normalizedMessage.includes("already registered") ||
        normalizedMessage.includes("user already registered")
      ) {
        setError("هذا البريد مسجل بالفعل. جرّب تسجيل الدخول.");
      } else if (normalizedMessage.includes("password")) {
        setError("كلمة المرور غير مقبولة. استخدم 8 أحرف على الأقل.");
      } else if (normalizedMessage.includes("email")) {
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

    if (!isSupabaseConfigured || !supabase) {
      setError("الاتصال بقاعدة البيانات غير مضبوط.");
      return;
    }

    if (!email.trim()) {
      setError("اكتب بريدك الإلكتروني أولًا.");
      return;
    }

    setLoading(true);

    try {
      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(
          email.trim().toLowerCase(),
          {
            redirectTo: window.location.origin,
          }
        );

      if (resetError) throw resetError;

      setMessage(
        "إذا كان البريد مسجلًا، فستصلك رسالة لاستعادة كلمة المرور."
      );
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
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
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
          {mode === "login"
            ? "مرحبًا بعودتك"
            : "أنشئ حسابك في MADAR"}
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
                        accountTypes.includes(option.value)
                          ? "selected"
                          : ""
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

                <div className="madar-activity-fields">
                  {accountTypes.map((type) => {
                    const option = accountOptions.find(
                      (item) => item.value === type
                    );

                    return (
                      <label key={type}>
                        أنشطة {option?.label}
                        <input
                          type="text"
                          value={activities[type]}
                          onChange={(event) =>
                            updateActivity(type, event.target.value)
                          }
                          placeholder="اكتب الأنشطة وافصل بينها بفاصلة"
                        />
                      </label>
                    );
                  })}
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
                  mode === "login"
                    ? "current-password"
                    : "new-password"
                }
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={
                  mode === "login"
                    ? "اكتب كلمة المرور"
                    : "8 أحرف على الأقل"
                }
                minLength={mode === "register" ? 8 : undefined}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={
                  showPassword
                    ? "إخفاء كلمة المرور"
                    : "إظهار كلمة المرور"
                }
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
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
                <Loader2
                  className="madar-auth-spinner"
                  size={19}
                />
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
