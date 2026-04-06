import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { Mail, Lock, User, ArrowRight } from "lucide-react";

const Auth = () => {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success(lang === "ar" ? "تم تسجيل الدخول بنجاح!" : "Logged in successfully!");
        navigate("/");
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: name },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        toast.success(lang === "ar" ? "تم إنشاء الحساب! تحقق من بريدك الإلكتروني." : "Account created! Check your email.");
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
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
                placeholder={lang === "ar" ? "كلمة المرور" : "Password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="ps-10"
              />
            </div>
            <Button type="submit" className="w-full gap-2" disabled={loading}>
              {loading ? "..." : (
                <>
                  {isLogin ? (lang === "ar" ? "دخول" : "Sign In") : (lang === "ar" ? "إنشاء" : "Sign Up")}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>
          <div className="mt-4 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-primary hover:underline"
            >
              {isLogin
                ? (lang === "ar" ? "ليس لديك حساب؟ أنشئ واحداً" : "No account? Create one")
                : (lang === "ar" ? "لديك حساب؟ سجل دخول" : "Have account? Sign in")}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
