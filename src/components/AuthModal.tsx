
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
  passwordRecovery?: boolean;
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
    registerDescription: "أنشئ حضورك في سوق الأحجار بخطوات بسيطة وواضحة.",
    registerStepOne: "بياناتك الأساسية",
    registerStepTwo: "بيانات الدخول",
    registerStepOneHint: "عرّفنا بنفسك وحدد كيف ستستخدم MADAR.",
    registerStepTwoHint: "استخدم بريدًا إلكترونيًا صالحًا وكلمة مرور قوية.",
    continue: "متابعة",
    back: "رجوع",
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
    recoveryTitle: "تعيين كلمة مرور جديدة",
    updatePassword: "حفظ كلمة المرور الجديدة",
    passwordUpdated: "تم تحديث كلمة المرور بنجاح.",
    passwordMismatch: "كلمتا المرور غير متطابقتين.",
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
    confirmEmail: "أرسلنا رمز تأكيد من 6 أرقام إلى بريدك الإلكتروني. أدخل الرمز هنا لتفعيل حسابك.",
    otpCode: "رمز التأكيد المكوّن من 6 أرقام", verifyButton: "تأكيد البريد وفتح حسابي", resendCode: "إعادة إرسال رسالة التأكيد", codeRequired: "أدخل رمز التأكيد المكوّن من 6 أرقام.", codeSent: "تم إرسال رسالة تأكيد جديدة إلى بريدك الإلكتروني.", invalidCode: "الرمز غير صحيح أو انتهت صلاحيته. اطلب رمزًا جديدًا وحاول مرة أخرى.",
    invalidLogin: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    alreadyRegistered: "هذا البريد مسجل بالفعل. جرّب تسجيل الدخول.",
    invalidPassword: "كلمة المرور غير مقبولة. استخدم 8 أحرف على الأقل.",
    invalidEmail: "تعذر استخدام البريد الإلكتروني. راجعه وحاول مرة أخرى.",
    unexpected: "حدث خطأ غير متوقع. حاول مرة أخرى.",
    resetEmail: "اكتب بريدك الإلكتروني أولًا.",
    resetSent: "إذا كان البريد مسجلًا، فستصلك رسالة لاستعادة كلمة المرور.",
    resetFailed: "تعذر إرسال رسالة الاستعادة. حاول مرة أخرى.",
    emailRateLimit: "تم تجاوز حد رسائل البريد مؤقتًا. انتظر قليلًا قبل طلب رسالة جديدة؛ لا تكرر الطلب الآن.",
    verificationSetupRequired: "إعداد تأكيد البريد في الخادم غير مفعّل. لم نسمح بفتح الحساب؛ يجب تفعيل تأكيد البريد واستخدام قالب الرمز المكوّن من 6 أرقام.",
    databaseError: "الاتصال بقاعدة البيانات غير مضبوط.",
  },
  EN: {
    subtitle: "EMPIRE OF STONES",
    welcome: "Welcome Back",
    createTitle: "Create Your MADAR Account",
    loginDescription: "Sign in to continue using the platform.",
    registerDescription: "Create your place in the stone marketplace in a few clear steps.",
    registerStepOne: "Your details",
    registerStepTwo: "Login details",
    registerStepOneHint: "Tell us who you are and how you will use MADAR.",
    registerStepTwoHint: "Use a valid email address and a strong password.",
    continue: "Continue",
    back: "Back",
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
    recoveryTitle: "Set a new password",
    updatePassword: "Save new password",
    passwordUpdated: "Your password has been updated successfully.",
    passwordMismatch: "The passwords do not match.",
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
    confirmEmail: "We sent a 6-digit verification code to your email address. Enter the code here to activate your account.",
    otpCode: "6-digit verification code", verifyButton: "Verify email and open my account", resendCode: "Resend confirmation email", codeRequired: "Enter the 6-digit verification code.", codeSent: "A new confirmation email has been sent to your email.", invalidCode: "The code is invalid or expired. Request a new code and try again.",
    invalidLogin: "Incorrect email address or password.",
    alreadyRegistered: "This email is already registered. Try signing in.",
    invalidPassword: "Password is not accepted. Use at least 8 characters.",
    invalidEmail: "Unable to use this email address. Check it and try again.",
    unexpected: "An unexpected error occurred. Please try again.",
    resetEmail: "Please enter your email address first.",
    resetSent: "If this email is registered, you will receive a password recovery message.",
    resetFailed: "Unable to send the recovery email. Please try again.",
    emailRateLimit: "Email sending is temporarily rate-limited. Wait before requesting another message; repeated requests will not help.",
    verificationSetupRequired: "Email confirmation is not enabled on the server. Access was blocked; enable email confirmation and use the 6-digit OTP email template.",
    databaseError: "Database connection is not configured.",
  },
};

export default function AuthModal({
  open,
  onClose,
  initialMode = "login",
  language,
  passwordRecovery = false,
}: AuthModalProps) {
  const isEnglish = language === "EN";
  const t = translations[language];

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [registerStep, setRegisterStep] = useState(0);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");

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
      setRegisterStep(0);
      setError("");
      setMessage("");
      setConfirmPassword("");
      setVerificationCode("");
      setIsVerifying(false);
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (open && passwordRecovery) {
      setMode("login");
      setRegisterStep(0);
      setIsVerifying(false);
      setPassword("");
      setConfirmPassword("");
      setError("");
      setMessage("");
    }
  }, [open, passwordRecovery]);

  if (!open) return null;

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setRegisterStep(0);
    setError("");
    setMessage("");
    setPassword("");
    setConfirmPassword("");
    setVerificationCode("");
    setIsVerifying(false);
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

      // Supabase intentionally returns an empty identities array for an
      // already-registered email to prevent account enumeration. No new
      // confirmation email is sent in that case.
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setMode("login");
        setIsVerifying(false);
        setError(t.alreadyRegistered);
        return;
      }

      if (data.session) {
        // A session at signup means email confirmation is disabled in Supabase.
        // Fail closed: do not let a newly registered account enter without OTP.
        await supabase.auth.signOut({ scope: "local" });
        setIsVerifying(false);
        setError(t.verificationSetupRequired);
        return;
      }

      setIsVerifying(true);
      setVerificationCode("");
      setMessage(t.confirmEmail);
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

  async function handleVerifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const normalizedEmail = email.trim().toLowerCase();
    const token = verificationCode.replace(/\s/g, "");
    if (token.length !== 6) { setError(t.codeRequired); return; }
    if (!supabase) { setError(t.databaseError); return; }
    setLoading(true);
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({ email: normalizedEmail, token, type: "email" });
      if (verifyError) throw verifyError;
      onClose();
    } catch {
      setError(t.invalidCode);
    } finally { setLoading(false); }
  }

  async function handleResendCode() {
    setError("");
    setMessage("");
    if (!supabase) { setError(t.databaseError); return; }
    setLoading(true);
    try {
      const { error: resendError } = await supabase.auth.resend({ type: "signup", email: email.trim().toLowerCase() });
      if (resendError) throw resendError;
      setMessage(t.codeSent);
    } catch (err) {
      const authError = err as { message?: string; code?: string; status?: number };
      const reason = (authError.message || authError.code || "").toLowerCase();
      setError(authError.status === 429 || reason.includes("rate limit") || reason.includes("over_email_send_rate_limit") ? t.emailRateLimit : authError.message || t.unexpected);
    } finally { setLoading(false); }
  }

  async function handleRecoverySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!supabase) { setError(t.databaseError); return; }
    if (password.length < 8) { setError(t.passwordLength); return; }
    if (password !== confirmPassword) { setError(t.passwordMismatch); return; }
    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setMessage(t.passwordUpdated);
      setPassword("");
      setConfirmPassword("");
      onClose();
    } catch (err) {
      const reason = (err as { message?: string }).message || t.unexpected;
      setError(reason);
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
    } catch (err) {
      const authError = err as { message?: string; code?: string; status?: number };
      const reason = (authError.message || authError.code || "").toLowerCase();
      setError(authError.status === 429 || reason.includes("rate limit") || reason.includes("over_email_send_rate_limit") ? t.emailRateLimit : t.resetFailed);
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
          {mode === "login" ? t.loginDescription : t.registerDescription}
        </p>
        {mode === "register" && !isVerifying && <div className="madar-auth-register-progress"><div className={registerStep===0?"active":"complete"}><span>1</span><b>{t.registerStepOne}</b></div><i className={registerStep===1?"complete":""}/><div className={registerStep===1?"active":""}><span>2</span><b>{t.registerStepTwo}</b></div><small>{registerStep===0?t.registerStepOneHint:t.registerStepTwoHint}</small></div>}

        {!passwordRecovery && <div className="madar-auth-tabs">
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
        </div>}

        <form onSubmit={passwordRecovery ? handleRecoverySubmit : isVerifying ? handleVerifyCode : handleSubmit} className="madar-auth-form">
          {passwordRecovery ? (
            <>
              <h3>{t.recoveryTitle}</h3>
              <label>{t.password}<input type="password" autoComplete="new-password" value={password} onChange={event=>setPassword(event.target.value)} placeholder={t.newPasswordPlaceholder} minLength={8} required /></label>
              <label>{t.confirmPassword}<input type="password" autoComplete="new-password" value={confirmPassword} onChange={event=>setConfirmPassword(event.target.value)} placeholder={t.confirmPassword} minLength={8} required /></label>
            </>
          ) : isVerifying ? (
            <>
              <label>{t.email}<input type="email" value={email} readOnly /></label>
              <label>{t.otpCode}<input type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={verificationCode} onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="123456" required autoFocus /></label>
              <button type="button" className="madar-forgot-password" onClick={handleResendCode} disabled={loading}>{t.resendCode}</button>
            </>
          ) : (
            <>
          {mode === "register" && registerStep === 0 && (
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

          {(mode === "login" || (mode === "register" && registerStep === 1)) && <>
          <label>
            {t.email}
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
          </label>

          {mode === "register" && (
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

          </>}

          {mode === "login" && (
            <button
              type="button"
              className="madar-forgot-password"
              onClick={handlePasswordReset}
              disabled={loading}
            >
              {t.forgotPassword}
            </button>
          )}

            </>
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

          {mode === "register" && !isVerifying && registerStep === 0 ? <button type="button" className="madar-auth-submit" disabled={loading} onClick={() => { if (!fullName.trim()) { setError(t.nameRequired); return; } if (accountTypes.length === 0) { setError(t.accountRequired); return; } setError(""); setRegisterStep(1); }}>{t.continue}</button> : <div className="madar-auth-submit-row">{mode === "register" && !isVerifying && <button type="button" className="madar-auth-back" onClick={() => { setError(""); setRegisterStep(0); }} disabled={loading}>{t.back}</button>}<button type="submit" className="madar-auth-submit" disabled={loading}>{loading ? <><Loader2 className="madar-auth-spinner" size={19}/>{t.loading}</> : passwordRecovery ? t.updatePassword : mode === "login" ? t.loginButton : isVerifying ? t.verifyButton : t.registerButton}</button></div>}
        </form>

        <p className="madar-auth-terms">
          {t.terms}
        </p>
      </section>
    </div>
  );
}
