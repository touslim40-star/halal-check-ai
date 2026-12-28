import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  ArrowRight, Eye, EyeOff, Gift, Loader2, Lock, Mail, Phone, ShieldCheck, User,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Lang = "ar" | "fr" | "en";
type Mode = "signin" | "signup";
type Method = "email" | "phone";

const PASSWORD_SYMBOLS = "!@#$%^&*()_+-=[]{};\':\"|<>?,./~" + String.fromCharCode(96, 92);

const L = {
  welcome: { ar: "مرحباً بعودتك", fr: "Bon retour", en: "Welcome back" },
  create: { ar: "أنشئ حسابك", fr: "Créez votre compte", en: "Create your account" },
  subSignin: { ar: "سجّل الدخول لمتابعة فحوصاتك ونقاطك", fr: "Connectez-vous pour retrouver vos scans et points", en: "Sign in to pick up your scans and points" },
  subSignup: { ar: "أنشئ حساباً ببريد صحيح لتأكيد ملكيته واسترجاع الوصول إليه", fr: "Créez un compte avec une adresse e-mail valide pour la confirmer et récupérer l’accès", en: "Create an account with a valid email so you can verify it and recover access" },
  email: { ar: "البريد الإلكتروني", fr: "E-mail", en: "Email" },
  phone: { ar: "رقم الهاتف", fr: "Téléphone", en: "Phone number" },
  password: { ar: "كلمة المرور", fr: "Mot de passe", en: "Password" },
  passwordConfirm: { ar: "تأكيد كلمة المرور", fr: "Confirmer le mot de passe", en: "Confirm password" },
  passwordHint: { ar: "لإنشاء حساب جديد: 12 حرفاً على الأقل مع حرف كبير وآخر صغير ورقم ورمز خاص.", fr: "Pour un nouveau compte : 12 caractères minimum, une majuscule, une minuscule, un chiffre et un symbole.", en: "For new accounts: at least 12 characters, including uppercase, lowercase, a number, and a symbol." },
  nameRequired: { ar: "أدخل اسماً صحيحاً من حرفين على الأقل.", fr: "Saisissez un nom d’au moins deux caractères.", en: "Enter a name with at least two characters." },
  passwordRules: { ar: "كلمة المرور الجديدة يجب أن تضم 12 حرفاً على الأقل، وحرفاً كبيراً وصغيراً ورقماً ورمزاً خاصاً.", fr: "Le nouveau mot de passe doit contenir au moins 12 caractères, une majuscule, une minuscule, un chiffre et un symbole.", en: "The new password must be at least 12 characters and include uppercase, lowercase, a number, and a symbol." },
  passwordMismatch: { ar: "كلمتا المرور غير متطابقتين.", fr: "Les mots de passe ne correspondent pas.", en: "The passwords do not match." },
  name: { ar: "الاسم", fr: "Nom", en: "Name" },
  signIn: { ar: "دخول", fr: "Se connecter", en: "Sign in" },
  signUp: { ar: "إنشاء الحساب", fr: "Créer le compte", en: "Create account" },
  or: { ar: "أو", fr: "OU", en: "OR" },
  google: { ar: "متابعة مع Google", fr: "Continuer avec Google", en: "Continue with Google" },
  apple: { ar: "متابعة مع Apple", fr: "Continuer avec Apple", en: "Continue with Apple" },
  forgot: { ar: "نسيت كلمة المرور؟", fr: "Mot de passe oublié ?", en: "Forgot password?" },
  toSignup: { ar: "ليس لديك حساب؟ أنشئ واحداً", fr: "Pas de compte ? Créez-en un", en: "No account? Create one" },
  toSignin: { ar: "لديك حساب؟ سجّل الدخول", fr: "Déjà un compte ? Connectez-vous", en: "Have an account? Sign in" },
  guest: { ar: "متابعة بدون حساب", fr: "Continuer sans compte", en: "Continue without an account" },
  guestNote: {
    ar: "⚠️ في وضع الضيف لن يتم حفظ تقدمك أو إنجازاتك",
    fr: "⚠️ En mode invité, votre progression ne sera pas sauvegardée",
    en: "⚠️ In guest mode your progress won't be saved",
  },
  sendCode: { ar: "إرسال رمز التحقق", fr: "Envoyer le code", en: "Send code" },
  codeSent: { ar: "أرسلنا رمزاً إلى هاتفك 📲", fr: "Code envoyé par SMS 📲", en: "We texted you a code 📲" },
  codeLabel: { ar: "رمز التحقق (6 أرقام)", fr: "Code (6 chiffres)", en: "Verification code (6 digits)" },
  verify: { ar: "تأكيد الرمز", fr: "Vérifier", en: "Verify" },
  changeNumber: { ar: "تغيير الرقم", fr: "Changer de numéro", en: "Change number" },
  phoneFormat: { ar: "أدخل الرقم بصيغة دولية مثل ‎+213xxxxxxxxx", fr: "Format international, ex. +213xxxxxxxxx", en: "Use international format, e.g. +213xxxxxxxxx" },
  welcomeBack: { ar: "أهلاً بعودتك 👋", fr: "Content de vous revoir 👋", en: "Welcome back 👋" },
  accountReady: {
    ar: "✅ تم إنشاء الحساب بنجاح.",
    fr: "✅ Votre compte a été créé.",
    en: "✅ Your account has been created.",
  },
  confirmEmail: {
    ar: "تم إنشاء الحساب! افتح بريدك لتأكيد الحساب 📧",
    fr: "Compte créé ! Confirmez votre e-mail 📧",
    en: "Account created! Check your email to confirm 📧",
  },
  resetSent: { ar: "أرسلنا رابط إعادة التعيين إلى بريدك 📧", fr: "Lien de réinitialisation envoyé 📧", en: "Reset link sent to your email 📧" },
  needEmail: { ar: "أدخل بريدك أولاً", fr: "Entrez d'abord votre e-mail", en: "Enter your email first" },
  guestToast: {
    ar: "متابعة كضيف — لن يتم حفظ تقدمك",
    fr: "Mode invité — progression non sauvegardée",
    en: "Guest mode — your progress won't be saved",
  },
  secure: { ar: "تسجيل الدخول وإدارة الحساب عبر خدمة المصادقة؛ لا نطلب بيانات البطاقة هنا.", fr: "La connexion est gérée par le service d’authentification ; aucune carte n’est demandée ici.", en: "Sign-in is handled by the authentication service; no card details are requested here." },
  cardNotice: { ar: "لن نطلب رقم بطاقتك أو رمز CVV في هذه الصفحة. عند الاشتراك ستنتقل إلى صفحة دفع مستضافة لدى مزوّد الدفع.", fr: "Ne saisissez jamais votre numéro de carte ou CVV ici. L’abonnement vous redirige vers la page de paiement hébergée par le prestataire.", en: "Never enter your card number or CVV here. Subscription checkout redirects to the payment provider’s hosted page." },
  refTitle: { ar: "كود الدعوة", fr: "Code de parrainage", en: "Referral code" },
  refNote: {
    ar: "صديقك يحصل على 50 نقطة بعد أول فحص لك",
    fr: "Votre ami gagne 50 points après votre premier scan",
    en: "Your friend earns 50 points after your first scan",
  },
};

/** Maps provider errors to accurate, human messages. Never invents a failure. */
const humanError = (raw: string, lang: Lang): string => {
  const m = (raw || "").toLowerCase();
  const pick = (ar: string, fr: string, en: string) => (lang === "ar" ? ar : lang === "fr" ? fr : en);

  if (m.includes("invalid login") || m.includes("invalid_credentials"))
    return pick("البريد أو كلمة المرور غير صحيحة", "E-mail ou mot de passe incorrect", "Incorrect email or password");
  if (m.includes("email not confirmed"))
    return pick("يرجى تأكيد بريدك الإلكتروني أولاً", "Confirmez d'abord votre e-mail", "Please confirm your email first");
  if (m.includes("already registered") || m.includes("user already"))
    return pick("هذا الحساب موجود مسبقاً — سجّل الدخول", "Ce compte existe déjà — connectez-vous", "This account already exists — sign in instead");
  if (m.includes("password") && (m.includes("6") || m.includes("short") || m.includes("weak")))
    return pick("تحقق من طول كلمة المرور وقوتها، ثم أعد المحاولة.", "Vérifiez la longueur et la complexité du mot de passe.", "Check the password length and complexity, then try again.");
  if (m.includes("rate limit") || m.includes("too many"))
    return pick("محاولات كثيرة، حاول بعد قليل", "Trop de tentatives, réessayez plus tard", "Too many attempts, try again shortly");
  if (m.includes("otp") && m.includes("expired"))
    return pick("انتهت صلاحية الرمز، اطلب رمزاً جديداً", "Code expiré, demandez-en un nouveau", "Code expired, request a new one");
  if (m.includes("token") || m.includes("invalid otp"))
    return pick("الرمز غير صحيح", "Code incorrect", "Incorrect code");
  if (m.includes("phone") && (m.includes("provider") || m.includes("disabled") || m.includes("unsupported")))
    return pick("تسجيل الدخول بالهاتف غير مفعّل حالياً", "La connexion par téléphone n'est pas activée", "Phone sign-in isn't enabled yet");
  if (m.includes("invalid phone") || m.includes("phone number"))
    return pick("رقم الهاتف غير صالح — استخدم الصيغة الدولية", "Numéro invalide — utilisez le format international", "Invalid phone number — use international format");
  if (m.includes("failed to fetch") || m.includes("network"))
    return pick("تحقق من اتصالك بالإنترنت", "Vérifiez votre connexion Internet", "Check your internet connection");
  if (m.includes("popup") || m.includes("closed"))
    return pick("تم إغلاق نافذة تسجيل الدخول", "Fenêtre de connexion fermée", "Sign-in window was closed");
  return pick("تعذّر إتمام العملية، حاول مرة أخرى", "Action impossible, réessayez", "Something went wrong, please try again");
};

const Auth = () => {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tr = (k: keyof typeof L) => L[k][(lang as Lang)] ?? L[k].en;

  const [mode, setMode] = useState<Mode>("signin");
  const [method, setMethod] = useState<Method>("email");
  const [loading, setLoading] = useState<string | null>(null);
  const [showPw, setShowPw] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [referralCode, setReferralCode] = useState("");

  const busyRef = useRef(false);
  const redirectedRef = useRef(false);

  // Session listener first, then hydrate — prevents missed sign-in events and redirect loops.
  useEffect(() => {
    const go = () => {
      if (redirectedRef.current) return;
      redirectedRef.current = true;
      const requested = searchParams.get("redirect");
      const destination = requested && requested.startsWith("/") && !requested.startsWith("//")
        ? requested
        : "/";
      navigate(destination, { replace: true });
    };
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) go();
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) go();
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) {
      setReferralCode(ref.toUpperCase());
      setMode("signup");
      try { localStorage.setItem("hc_ref", ref.toUpperCase()); } catch { /* ignore */ }
    } else {
      try {
        const stored = localStorage.getItem("hc_ref");
        if (stored) setReferralCode(stored);
      } catch { /* ignore */ }
    }
  }, [searchParams]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busyRef.current) return;
    busyRef.current = true;
    setLoading("email");
    const cleanEmail = email.trim().toLowerCase();

    if (mode === "signup") {
      if (name.trim().length < 2) {
        busyRef.current = false;
        setLoading(null);
        toast.error(tr("nameRequired"));
        return;
      }
      if (password.length < 12 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password) || !Array.from(PASSWORD_SYMBOLS).some((symbol) => password.includes(symbol))) {
        busyRef.current = false;
        setLoading(null);
        toast.error(tr("passwordRules"));
        return;
      }
      if (password !== confirmPassword) {
        busyRef.current = false;
        setLoading(null);
        toast.error(tr("passwordMismatch"));
        return;
      }
    }

    try {
      if (mode === "signin") {
        const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;
        if (data.session) toast.success(tr("welcomeBack"));
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              display_name: name.trim() || cleanEmail.split("@")[0],
              referred_by: referralCode || null,
              preferred_language: lang,
            },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        try { localStorage.removeItem("hc_ref"); } catch { /* ignore */ }
        toast.success(data.session ? tr("accountReady") : tr("confirmEmail"));
      }
    } catch (err) {
      toast.error(humanError((err as Error)?.message ?? "", lang as Lang));
    } finally {
      busyRef.current = false;
      setLoading(null);
    }
  };

  const sendOtp = async () => {
    const clean = phone.replace(/[\s()-]/g, "");
    if (!/^\+\d{8,15}$/.test(clean)) {
      toast.error(humanError("invalid phone", lang as Lang));
      return;
    }
    setLoading("otp");
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: clean,
        options: { data: { referred_by: referralCode || null, preferred_language: lang } },
      });
      if (error) throw error;
      setOtpSent(true);
      toast.success(tr("codeSent"));
    } catch (err) {
      toast.error(humanError((err as Error)?.message ?? "", lang as Lang));
    } finally {
      setLoading(null);
    }
  };

  const verifyOtp = async () => {
    const clean = phone.replace(/[\s()-]/g, "");
    setLoading("verify");
    try {
      const { data, error } = await supabase.auth.verifyOtp({ phone: clean, token: otp.trim(), type: "sms" });
      if (error) throw error;
      if (data.session) toast.success(tr("welcomeBack"));
    } catch (err) {
      toast.error(humanError((err as Error)?.message ?? "", lang as Lang));
    } finally {
      setLoading(null);
    }
  };

  const handleForgot = async () => {
    const target = email.trim().toLowerCase();
    if (!target) return toast.error(tr("needEmail"));
    setLoading("forgot");
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(target, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      toast.success(tr("resetSent"));
    } catch (err) {
      toast.error(humanError((err as Error)?.message ?? "", lang as Lang));
    } finally {
      setLoading(null);
    }
  };

  const oauth = async (provider: "google" | "apple") => {
    setLoading(provider);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
      if (result.error) toast.error(humanError(result.error.message ?? "", lang as Lang));
    } catch (err) {
      toast.error(humanError((err as Error)?.message ?? "", lang as Lang));
    } finally {
      setLoading(null);
    }
  };

  const continueAsGuest = () => {
    try { localStorage.setItem("hc_guest_mode", "1"); } catch { /* ignore */ }
    toast.info(tr("guestToast"));
    navigate("/", { replace: true });
  };

  const busy = loading !== null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="animate-fade-in mb-5 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-emerald-600 shadow-lg">
            <ShieldCheck className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            {mode === "signin" ? tr("welcome") : tr("create")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "signin" ? tr("subSignin") : tr("subSignup")}
          </p>
        </div>

        <Card className="animate-scale-in border-border/60 shadow-xl">
          <CardContent className="pt-6">
            {mode === "signup" && referralCode && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/10 p-3">
                <Gift className="h-5 w-5 shrink-0 text-primary" />
                <div className="text-xs">
                  <div className="font-semibold">{tr("refTitle")}: {referralCode}</div>
                  <div className="text-muted-foreground">{tr("refNote")}</div>
                </div>
              </div>
            )}

            {/* Method switcher */}
            <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
              {(["email", "phone"] as Method[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => { setMethod(m); setOtpSent(false); }}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all",
                    method === m ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                  )}
                >
                  {m === "email" ? <Mail className="h-3.5 w-3.5" /> : <Phone className="h-3.5 w-3.5" />}
                  {m === "email" ? tr("email") : tr("phone")}
                </button>
              ))}
            </div>

            {method === "email" ? (
              <form onSubmit={handleEmailSubmit} className="space-y-3">
                {mode === "signup" && (
                  <div className="relative">
                    <User className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder={tr("name")}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      maxLength={80}
                      autoComplete="name"
                      className="ps-10"
                    />
                  </div>
                )}
                <div className="relative">
                  <Mail className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder={tr("email")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="ps-10"
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    type={showPw ? "text" : "password"}
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    placeholder={tr("password")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={mode === "signup" ? 12 : 6}
                    maxLength={128}
                    className="px-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    className="absolute end-3 top-3 text-muted-foreground hover:text-foreground"
                    aria-label="toggle password"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {mode === "signup" && (
                  <div className="space-y-2">
                    <div className="relative">
                      <Lock className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="password"
                        autoComplete="new-password"
                        placeholder={tr("passwordConfirm")}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={12}
                        maxLength={128}
                        className="ps-10"
                      />
                    </div>
                    <p className="px-1 text-[11px] leading-5 text-muted-foreground">{tr("passwordHint")}</p>
                  </div>
                )}
                <Button type="submit" className="h-11 w-full gap-2 text-base" disabled={busy}>
                  {loading === "email" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      {mode === "signin" ? tr("signIn") : tr("signUp")}
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                    </>
                  )}
                </Button>
                {mode === "signin" && (
                  <button
                    type="button"
                    onClick={handleForgot}
                    disabled={busy}
                    className="block w-full text-center text-xs text-muted-foreground hover:text-primary hover:underline"
                  >
                    {tr("forgot")}
                  </button>
                )}
              </form>
            ) : (
              <div className="space-y-3">
                {!otpSent ? (
                  <>
                    <div className="relative">
                      <Phone className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="tel"
                        dir="ltr"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="+213 5 55 55 55 55"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="ps-10"
                      />
                    </div>
                    <p className="text-[11px] text-muted-foreground">{tr("phoneFormat")}</p>
                    <Button className="h-11 w-full gap-2" onClick={sendOtp} disabled={busy}>
                      {loading === "otp" ? <Loader2 className="h-4 w-4 animate-spin" /> : tr("sendCode")}
                    </Button>
                  </>
                ) : (
                  <>
                    <label className="block text-xs text-muted-foreground">{tr("codeLabel")}</label>
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      placeholder="••••••"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                      className="text-center text-lg tracking-[0.5em]"
                    />
                    <Button className="h-11 w-full gap-2" onClick={verifyOtp} disabled={busy || otp.length < 4}>
                      {loading === "verify" ? <Loader2 className="h-4 w-4 animate-spin" /> : tr("verify")}
                    </Button>
                    <button
                      type="button"
                      onClick={() => { setOtpSent(false); setOtp(""); }}
                      className="block w-full text-center text-xs text-muted-foreground hover:text-primary hover:underline"
                    >
                      {tr("changeNumber")}
                    </button>
                  </>
                )}
              </div>
            )}

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-card px-2 text-muted-foreground">{tr("or")}</span>
              </div>
            </div>

            <Button type="button" variant="outline" className="h-11 w-full gap-2" disabled={busy} onClick={() => oauth("google")}>
              {loading === "google" ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                <svg className="h-4 w-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              )}
              {tr("google")}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="mt-2 h-11 w-full gap-2 bg-foreground text-background hover:bg-foreground/90 hover:text-background"
              disabled={busy}
              onClick={() => oauth("apple")}
            >
              {loading === "apple" ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>
              )}
              {tr("apple")}
            </Button>

            <button
              type="button"
              onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setOtpSent(false); }}
              className="mt-4 block w-full text-center text-sm text-primary hover:underline"
            >
              {mode === "signin" ? tr("toSignup") : tr("toSignin")}
            </button>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-card px-2 text-muted-foreground">{tr("or")}</span>
              </div>
            </div>

            <Button type="button" variant="ghost" className="w-full text-muted-foreground" onClick={continueAsGuest} disabled={busy}>
              {tr("guest")}
            </Button>
            <p className="mt-2 px-2 text-center text-[11px] text-muted-foreground">{tr("guestNote")}</p>
          </CardContent>
        </Card>

        <div className="mt-4 space-y-2 text-center">
          <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" />
            {tr("secure")}
          </p>
          <p className="mx-auto max-w-sm text-[11px] leading-5 text-muted-foreground">{tr("cardNotice")}</p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
