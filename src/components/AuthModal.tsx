
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { X, Eye, EyeOff, Loader2 } from "lucide-react";

type Language = "AR" | "EN";
type AuthMode = "login" | "register";
type AccountType = "buyer" | "trader";

type AuthModalProps = {
  open: boolean;
  onClose: () => void;
  initialMode?: AuthMode;
  language: Language;
};

const accountOptions: {
  value: AccountType;
  label: { AR: string; EN: string };
}[] = [
  { value: "buyer", label: { AR: "مشتري", EN: "Buyer" } },
  { value: "trader", label: { AR: "تاجر", EN: "Trader" } },
];

const accountLabels: Record<AccountType, string> = {
  buyer: "مشتري",
  trader: "تاجر",
};

const translations = {
  AR: {
    subtitle: "إمبراطورية الأحجار",
    welcome: "مرحبًا بعودتك",
    createTitle: "أنشئ حسابك في MADAR",
    loginDescription: "سجّل الدخول لمتابعة استخدام المنصة.",
    registerDescription: "اختر نوع نشاطك وابدأ رحلتك معنا.",
    loginTab: "تسجيل الدخول",
    registerTab: "حساب جديد",
    fullName: "الاسم بالكامل",
    fullNamePlaceholder: "اكتب اسمك",
    phone: "رقم الهاتف",
    accountType: "نوع الحساب",
    activities: "أنشطة",
    activitiesPlaceholder: "اكتب الأنشطة وافصل بينها بفاصلة",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    passwordPlaceholder: "اكتب كلمة المرور",
    newPasswordPlaceholder: "8 أحرف على الأقل",
    forgotPassword: "نسيت كلمة المرور؟",
    confirmPassword: "تأكيد كلمة المرور",
    passwordMismatch: "كلمتا المرور غير متطابقتين.",
    otpTitle: "تأكيد البريد الإلكتروني",
    otpDescription: "أدخل رمز التأكيد المكوّن من 6 أرقام الذي أرسلناه إلى بريدك الإلكتروني.",
    otpPlaceholder: "123456",
    verifyOtp: "تأكيد الرمز وإنشاء الحساب",
    resendOtp: "إعادة إرسال الرمز",
    otpSent: "أرسلنا رمز التأكيد إلى بريدك الإلكتروني. أدخله لتفعيل حسابك.",
    otpInvalid: "رمز التأكيد غير صحيح أو انتهت صلاحيته. حاول مرة أخرى.",
    otpResent: "تم إرسال رمز جديد إلى بريدك الإلكتروني.",
    showPassword: "إظهار كلمة المرور",
    hidePassword: "إخفاء كلمة المرور",
    close: "إغلاق",
    loading: "جارٍ التنفيذ...",
    loginButton: "دخول إلى حسابي",
    registerButton: "إنشاء الحساب",
    terms: "بإنشاء الحساب، أنت توافق على شروط استخدام المنصة.",
    configuredError: "الاتصال بقاعدة البيانات غير مضبوط. راجع إعدادات Supabase.",
    emailRequired: "اكتب بريدك الإلكتروني.",
    passwordRequired: "اكتب كلمة المرور.",
    passwordLength: "كلمة المرور يجب أن تكون 8 أحرف على الأقل.",
    nameRequired: "اكتب الاسم بالكامل.",
    accountRequired: "اختر نوع حساب واحدًا على الأقل.",
    registerSuccess: "تم إنشاء الحساب بنجاح.",
    confirmEmail: "تم إنشاء الحساب. راجع بريدك الإلكتروني واضغط على رابط التأكيد لتفعيل الحساب.",
    invalidLogin: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    alreadyRegistered: "هذا البريد مسجل بالفعل. جرّب تسجيل الدخول.",
    invalidPassword: "كلمة المرور غير مقبولة. استخدم 8 أحرف على الأقل.",
    invalidEmail: "تعذر استخدام البريد الإلكتروني. راجعه وحاول مرة أخرى.",
    unexpected: "حدث خطأ غير متوقع. حاول مرة أخرى.",
    resetEmail: "اكتب بريدك الإلكتروني أولًا.",
    resetSent: "إذا كان البريد مسجلًا، فستصلك رسالة لاستعادة كلمة المرور.",
    resetFailed: "تعذر إرسال رسالة الاستعادة. حاول مرة أخرى.",
    databaseError: "الاتصال بقاعدة البيانات غير مضبوط.",
  },
  EN: {
    subtitle: "EMPIRE OF STONES",
    welcome: "Welcome Back",
    createTitle: "Create Your MADAR Account",
    loginDescription: "Sign in to continue using the platform.",
    registerDescription: "Choose your account type and start your journey with us.",
    loginTab: "Sign In",
    registerTab: "Create Account",
    fullName: "Full Name",
    fullNamePlaceholder: "Enter your full name",
    phone: "Phone Number",
    accountType: "Account type",
    activities: "Activities",
    activitiesPlaceholder: "Enter activities separated by commas",
    email: "Email Address",
    password: "Password",
    passwordPlaceholder: "Enter your password",
    newPasswordPlaceholder: "At least 8 characters",
    forgotPassword: "Forgot password?",
    confirmPassword: "Confirm password",
    passwordMismatch: "The passwords do not match.",
    otpTitle: "Verify your email",
    otpDescription: "Enter the 6-digit verification code sent to your email address.",
    otpPlaceholder: "123456",
    verifyOtp: "Verify code and create account",
    resendOtp: "Resend code",
    otpSent: "We sent a verification code to your email. Enter it to activate your account.",
    otpInvalid: "The verification code is invalid or expired. Please try again.",
    otpResent: "A new verification code has been sent to your email.",
    showPassword: "Show password",
    hidePassword: "Hide password",
    close: "Close",
    loading: "Processing...",
    loginButton: "Sign In to My Account",
    registerButton: "Create Account",
    terms: "By creating an account, you agree to the platform's terms of use.",
    configuredError: "Database connection is not configured. Check your Supabase settings.",
    emailRequired: "Please enter your email address.",
    passwordRequired: "Please enter your password.",
    passwordLength: "Password must be at least 8 characters long.",
    nameRequired: "Please enter your full name.",
    accountRequired: "Please select at least one account type.",
    registerSuccess: "Your account has been created successfully.",
    confirmEmail: "Your account has been created. Check your email and click the confirmation link to activate it.",
    invalidLogin: "Incorrect email address or password.",
    alreadyRegistered: "This email is already registered. Try signing in.",
    invalidPassword: "Password is not accepted. Use at least 8 characters.",
    invalidEmail: "Unable to use this email address. Check it and try again.",
    unexpected: "An unexpected error occurred. Please try again.",
    resetEmail: "Please enter your email address first.",
    resetSent: "If this email is registered, you will receive a password recovery message.",
    resetFailed: "Unable to send the recovery email. Please try again.",
    databaseError: "Database connection is not configured.",
  },
};

export default function AuthModal({
  open,
  onClose,
  initialMode = "login",
  language,
}: AuthModalProps) {
  const isEnglish = language === "EN";
  const t = translations[language];

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [awaitingEmailOtp, setAwaitingEmailOtp] = useState(false);
  const [emailOtp, setEmailOtp] = useState("");

  const [accountTypes, setAccountTypes] = useState<AccountType[]>(["buyer"]);

  const [activities, setActivities] = useState<
    Record<AccountType, string>
  >({
    buyer: "",
    trader: "",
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
      setAwaitingEmailOtp(false);
      setEmailOtp("");
      setConfirmPassword("");
    }
  }, [open, initialMode]);

  if (!open) return null;

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError("");
    setMessage("");
    setPassword("");
    setConfirmPassword("");
    setAwaitingEmailOtp(false);
    setEmailOtp("");
  }

  function toggleAccount(type: AccountType) {
    setAccountTypes([type]);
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
    if (awaitingEmailOtp) {
      await handleVerifyEmailOtp();
      return;
    }

    setError("");
    setMessage("");

    if (!isSupabaseConfigured || !supabase) {
      setError(t.configuredError);
      return;
    }

    if (!email.trim()) {
      setError(t.emailRequired);
      return;
    }

    if (!password) {
      setError(t.passwordRequired);
      return;
    }

    if (mode === "register") {
      if (password.length < 8) {
        setError(t.passwordLength);
        return;
      }

      if (password !== confirmPassword) {
        setError(t.passwordMismatch);
        return;
      }

      if (!fullName.trim()) {
        setError(t.nameRequired);
        return;
      }

      if (accountTypes.length === 0) {
        setError(t.accountRequired);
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

        // App.tsx already listens to Supabase auth state changes.
        // Closing the modal is enough; a full reload would discard UI state.
        onClose();
        return;
      }

      const primaryAccount = accountTypes[0] ?? "buyer";

      // Keep the legacy profiles.role value compatible with the
      // existing database constraint while storing the full MADAR role
      // selection in hf_account_roles through account_types metadata.
      const legacyRole = primaryAccount === "trader" ? "merchant" : "buyer";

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
              account_types: accountTypes,
              activities: getActivities(),
              role: legacyRole,
              sub_role: accountTypes
                .map((type) => accountLabels[type])
                .join("، "),
            },
          },
        });

      if (authError) throw authError;

      if (data.session) {
        setMessage(t.registerSuccess);
        // The app-level auth listener receives the new session.
        onClose();
        return;
      }

      setAwaitingEmailOtp(true);
      setMessage(t.otpSent);
    } catch (err) {
      const authError = err as { message?: string };
      const rawMessage = authError.message || "";
      const normalizedMessage = rawMessage.toLowerCase();

      if (
        normalizedMessage.includes("invalid login") ||
        normalizedMessage.includes("invalid_credentials")
      ) {
        setError(t.invalidLogin);
      } else if (
        normalizedMessage.includes("already registered") ||
        normalizedMessage.includes("user already registered")
      ) {
        setError(t.alreadyRegistered);
      } else if (normalizedMessage.includes("password")) {
        setError(t.invalidPassword);
      } else if (normalizedMessage.includes("email")) {
        setError(t.invalidEmail);
      } else {
        setError(rawMessage || t.unexpected);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyEmailOtp() {
    setError("");
    setMessage("");

    if (!supabase || !email.trim() || !/^\\d{6}$/.test(emailOtp.trim())) {
      setError(t.otpInvalid);
      return;
    }

    setLoading(true);
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: emailOtp.trim(),
        type: "email",
      });
      if (verifyError) throw verifyError;
      setMessage(t.registerSuccess);
      onClose();
    } catch {
      setError(t.otpInvalid);
    } finally {
      setLoading(false);
    }
  }

  async function handleResendEmailOtp() {
    setError("");
    setMessage("");
    if (!supabase || !email.trim()) {
      setError(t.emailRequired);
      return;
    }

    setLoading(true);
    try {
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: email.trim().toLowerCase(),
        options: { emailRedirectTo: window.location.origin },
      });
      if (resendError) throw resendError;
      setMessage(t.otpResent);
    } catch {
      setError(t.otpInvalid);
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordReset() {
    setError("");
    setMessage("");

    if (!isSupabaseConfigured || !supabase) {
      setError(t.databaseError);
      return;
    }

    if (!email.trim()) {
      setError(t.resetEmail);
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

      setMessage(t.resetSent);
    } catch {
      setError(t.resetFailed);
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
        dir={isEnglish ? "ltr" : "rtl"}
        lang={language.toLowerCase()}
      >
        <button
          type="button"
          className="madar-auth-close"
          onClick={onClose}
          disabled={loading}
          aria-label={t.close}
        >
          <X size={21} />
        </button>

        <div className="madar-auth-brand">MADAR</div>
        <p className="madar-auth-subtitle">{t.subtitle}</p>

        <h2 id="madar-auth-title">
          {mode === "login" ? t.welcome : t.createTitle}
        </h2>

        <p className="madar-auth-description">
          {mode === "login"
            ? t.loginDescription
            : t.registerDescription}
        </p>

        <div className="madar-auth-tabs">
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => switchMode("login")}
            disabled={loading}
          >
            {t.loginTab}
          </button>

          <button
            type="button"
            className={mode === "register" ? "active" : ""}
            onClick={() => switchMode("register")}
            disabled={loading}
          >
            {t.registerTab}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="madar-auth-form">
          {!awaitingEmailOtp && mode === "register" && (
            <>
              <label>
                {t.fullName}
                <input
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder={t.fullNamePlaceholder}
                  required
                />
              </label>

              <label>
                {t.phone}
                <input
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="01xxxxxxxxx"
                />
              </label>

              <fieldset className="madar-account-options">
                <legend>{t.accountType}</legend>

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
                      <span>{option.label[language]}</span>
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
                        {t.activities} {option?.label[language]}
                        <input
                          type="text"
                          value={activities[type]}
                          onChange={(event) =>
                            updateActivity(type, event.target.value)
                          }
                          placeholder={t.activitiesPlaceholder}
                        />
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </>
          )}

          {!awaitingEmailOtp && <label>
            {t.email}
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              required
            />
          </label>}

          {!awaitingEmailOtp && <label>
            {t.password}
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
                    ? t.passwordPlaceholder
                    : t.newPasswordPlaceholder
                }
                minLength={mode === "register" ? 8 : undefined}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={
                  showPassword ? t.hidePassword : t.showPassword
                }
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </label>}

          {!awaitingEmailOtp && mode === "register" && (
            <label>
              {t.confirmPassword}
              <div className="madar-password-wrap">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder={t.confirmPassword}
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  aria-label={showConfirmPassword ? t.hidePassword : t.showPassword}
                >
                  {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </label>
          )}

          {awaitingEmailOtp && (
            <>
              <div className="madar-auth-description">
                <strong>{t.otpTitle}</strong>
                <p>{t.otpDescription}</p>
              </div>
              <label>
                {t.email} — {email.trim().toLowerCase()}
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={emailOtp}
                  onChange={(event) => setEmailOtp(event.target.value.replace(/\\D/g, "").slice(0, 6))}
                  placeholder={t.otpPlaceholder}
                  required
                />
              </label>
              <button type="button" className="madar-forgot-password" onClick={handleResendEmailOtp} disabled={loading}>
                {t.resendOtp}
              </button>
            </>
          )}

          {!awaitingEmailOtp && mode === "login" && (
            <button
              type="button"
              className="madar-forgot-password"
              onClick={handlePasswordReset}
              disabled={loading}
            >
              {t.forgotPassword}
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
                {t.loading}
              </>
            ) : mode === "login" ? (
              t.loginButton
            ) : awaitingEmailOtp ? (
              t.verifyOtp
            ) : (
              t.registerButton
            )}
          </button>
        </form>

        <p className="madar-auth-terms">
          {t.terms}
        </p>
      </section>
    </div>
  );
}
