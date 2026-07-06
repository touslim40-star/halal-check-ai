import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { Mail, Lock, User, ArrowRight, Gift, Loader2 } from "lucide-react";

const friendlyError = (msg: string, lang: string) => {
  const m = msg.toLowerCase();
  if (lang === "ar") {
    if (m.includes("invalid login") || m.includes("invalid_credentials")) return "البريد أو كلمة المرور غير صحيحة";
    if (m.includes("email not confirmed")) return "يرجى تأكيد بريدك أولاً";
    if (m.includes("already registered") || m.includes("user already")) return "هذا الحساب موجود مسبقاً، سجّل دخول";
    if (m.includes("password") && m.includes("6")) return "كلمة المرور يجب أن تكون 6 أحرف على الأقل";
    if (m.includes("rate limit")) return "محاولات كثيرة، حاول لاحقاً";
    if (m.includes("network") || m.includes("fetch")) return "تحقق من الاتصال بالإنترنت";
    return "حدث خطأ، حاول مرة أخرى";
  }
  return msg;
};

const Auth = () => {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const submittingRef = useRef(false);
  const redirectedRef = useRef(false);

  // Auto-redirect if already signed in + listen for new sessions
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session && !redirectedRef.current) {
        redirectedRef.current = true;
        navigate("/", { replace: true });
      }
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session && !redirectedRef.current) {
        redirectedRef.current = true;
        navigate("/", { replace: true });
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) {
      setReferralCode(ref.toUpperCase());
      setIsLogin(false);
      try { localStorage.setItem("hc_ref", ref.toUpperCase()); } catch {}
    } else {
      try {
        const stored = localStorage.getItem("hc_ref");
        if (stored) setReferralCode(stored);
      } catch {}
    }
  }, [searchParams]);

  const handleForgot = async () => {
    const target = email.trim();
    if (!target) {
      toast.error(lang === "ar" ? "أدخل بريدك أولاً" : "Enter your email first");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(target, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) toast.error(friendlyError(error.message, lang));
    else toast.success(lang === "ar" ? "تم إرسال رابط الإعادة إلى بريدك 📧" : "Reset link sent 📧");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();
    const successMsg =
      lang === "ar" ? "✅ تم إنشاء حسابك وحفظه بأمان في السحابة."
      : lang === "fr" ? "✅ Votre compte a été créé et sauvegardé en toute sécurité dans le cloud."
      : "✅ Your account has been successfully created and securely saved in the cloud.";

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;
        if (data.session) toast.success(successMsg);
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
        try { localStorage.removeItem("hc_ref"); } catch {}

        if (data.session) {
          toast.success(successMsg);
        } else {
          toast.success(
            lang === "ar" ? "تم إنشاء الحساب! تحقق من بريدك لتأكيد الحساب 📧"
            : lang === "fr" ? "Compte créé ! Vérifiez votre email pour confirmer 📧"
            : "Account created! Check your email to confirm 📧"
          );
        }
      }
    } catch (err: any) {
      toast.error(friendlyError(err?.message || "Error", lang));
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  const continueAsGuest = () => {
    try { localStorage.setItem("hc_guest_mode", "1"); } catch {}
    toast.info(
      lang === "ar" ? "متابعة كضيف — لن يتم حفظ تقدمك بشكل دائم"
      : lang === "fr" ? "Mode invité — votre progression ne sera pas sauvegardée"
      : "Guest mode — your progress won't be permanently saved"
    );
    navigate("/", { replace: true });
  };


  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="text-4xl mb-2">🔐</div>
          <CardTitle className="text-2xl">
            {isLogin
              ? (lang === "ar" ? "تسجيل الدخول" : "Sign In")
              : (lang === "ar" ? "إنشاء حساب" : "Create Account")}
          </CardTitle>
          <p className="text-muted-foreground text-sm mt-1">
            {lang === "ar" ? "سجل لحفظ فحوصاتك وكسب النقاط" : "Sign up to save scans & earn points"}
          </p>
        </CardHeader>
        <CardContent>
          {!isLogin && referralCode && (
            <div className="mb-4 rounded-xl bg-primary/10 border border-primary/20 p-3 flex items-center gap-2">
              <Gift className="w-5 h-5 text-primary shrink-0" />
              <div className="text-xs">
                <div className="font-semibold">
                  {lang === "ar" ? `كود الدعوة: ${referralCode}` : `Referral: ${referralCode}`}
                </div>
                <div className="text-muted-foreground">
                  {lang === "ar"
                    ? "صديقك يحصل على 50 نقطة بعد أول فحص لك"
                    : "Your friend earns 50 pts after your first scan"}
                </div>
              </div>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="relative">
                <User className="absolute top-3 start-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={lang === "ar" ? "الاسم" : "Name"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="ps-10"
                />
              </div>
            )}
            <div className="relative">
              <Mail className="absolute top-3 start-3 h-4 w-4 text-muted-foreground" />
              <Input
                type="email"
                autoComplete="email"
                placeholder={lang === "ar" ? "البريد الإلكتروني" : "Email"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="ps-10"
              />
            </div>
            <div className="relative">
              <Lock className="absolute top-3 start-3 h-4 w-4 text-muted-foreground" />
              <Input
                type="password"
                autoComplete={isLogin ? "current-password" : "new-password"}
                placeholder={lang === "ar" ? "كلمة المرور" : "Password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="ps-10"
              />
            </div>
            <Button type="submit" className="w-full gap-2" disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  {isLogin ? (lang === "ar" ? "دخول" : "Sign In") : (lang === "ar" ? "إنشاء" : "Sign Up")}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
            <div className="relative flex justify-center text-xs"><span className="bg-card px-2 text-muted-foreground">{lang === "ar" ? "أو" : "OR"}</span></div>
          </div>
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2"
            disabled={loading}
            onClick={async () => {
              const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
              if (result.error) toast.error(result.error.message || "Google sign-in failed");
            }}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            {lang === "ar" ? "متابعة مع Google" : "Continue with Google"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2 mt-2 bg-foreground text-background hover:bg-foreground/90 hover:text-background"
            disabled={loading}
            onClick={async () => {
              const result = await lovable.auth.signInWithOAuth("apple", { redirect_uri: window.location.origin });
              if (result.error) toast.error(result.error.message || "Apple sign-in failed");
            }}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>
            {lang === "ar" ? "متابعة مع Apple" : "Continue with Apple"}
          </Button>
          {isLogin && (
            <div className="mt-3 text-center">
              <button
                type="button"
                onClick={handleForgot}
                className="text-xs text-muted-foreground hover:text-primary hover:underline"
              >
                {lang === "ar" ? "نسيت كلمة المرور؟" : "Forgot password?"}
              </button>
            </div>
          )}
          <div className="mt-4 text-center">

            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-primary hover:underline"
            >
              {isLogin
                ? (lang === "ar" ? "ليس لديك حساب؟ أنشئ واحداً" : "No account? Create one")
                : (lang === "ar" ? "لديك حساب؟ سجل دخول" : "Have account? Sign in")}
            </button>
          </div>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
            <div className="relative flex justify-center text-xs"><span className="bg-card px-2 text-muted-foreground">{lang === "ar" ? "أو" : lang === "fr" ? "OU" : "OR"}</span></div>
          </div>

          <Button
            type="button"
            variant="ghost"
            className="w-full text-muted-foreground hover:text-foreground"
            onClick={continueAsGuest}
            disabled={loading}
          >
            {lang === "ar" ? "متابعة بدون حساب" : lang === "fr" ? "Continuer sans compte" : "Continue without account"}
          </Button>
          <p className="text-xs text-center text-muted-foreground mt-2 px-2">
            {lang === "ar"
              ? "⚠️ في وضع الضيف لن يتم حفظ تقدمك أو إنجازاتك بشكل دائم"
              : lang === "fr"
              ? "⚠️ En mode invité, votre progression ne sera pas sauvegardée"
              : "⚠️ In guest mode, your progress won't be permanently saved"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
