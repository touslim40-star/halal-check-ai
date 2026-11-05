import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/hooks/useAccount";
import { useLanguage } from "@/contexts/LanguageContext";
import AppHeader from "@/components/AppHeader";
import UserAvatar from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { COLLECTION_LABELS, PRESET_AVATARS } from "@/lib/avatars";
import { Language, languageNames } from "@/i18n/translations";
import {
  BarChart3, Camera, Check, ChevronLeft, Crown, Loader2, LogOut, RefreshCw, Shield, Sparkles, Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const L = {
  title: { ar: "حسابي", fr: "Mon compte", en: "My account" },
  subtitle: {
    ar: "بياناتك محفوظة ومشفّرة في السحابة ومتزامنة على كل أجهزتك",
    fr: "Vos données sont chiffrées dans le cloud et synchronisées sur tous vos appareils",
    en: "Your data is encrypted in the cloud and synced across all your devices",
  },
  avatar: { ar: "الصورة الشخصية", fr: "Photo de profil", en: "Profile picture" },
  upload: { ar: "رفع صورة", fr: "Importer une photo", en: "Upload photo" },
  remove: { ar: "إزالة", fr: "Retirer", en: "Remove" },
  profile: { ar: "الملف الشخصي", fr: "Profil", en: "Profile" },
  name: { ar: "الاسم", fr: "Nom", en: "Name" },
  email: { ar: "البريد الإلكتروني", fr: "E-mail", en: "Email" },
  language: { ar: "اللغة", fr: "Langue", en: "Language" },
  save: { ar: "حفظ التغييرات", fr: "Enregistrer", en: "Save changes" },
  saved: { ar: "تم الحفظ في السحابة ✅", fr: "Enregistré dans le cloud ✅", en: "Saved to the cloud ✅" },
  subscription: { ar: "الاشتراك", fr: "Abonnement", en: "Subscription" },
  free: { ar: "الخطة المجانية", fr: "Formule gratuite", en: "Free plan" },
  upgrade: { ar: "الترقية", fr: "Améliorer", en: "Upgrade" },
  manage: { ar: "إدارة الاشتراك", fr: "Gérer l'abonnement", en: "Manage subscription" },
  restore: { ar: "استعادة الاشتراك", fr: "Restaurer l'achat", en: "Restore purchase" },
  restored: { ar: "تم تحديث حالة اشتراكك ✅", fr: "Abonnement mis à jour ✅", en: "Subscription refreshed ✅" },
  noSub: { ar: "لا يوجد اشتراك نشط على هذا الحساب", fr: "Aucun abonnement actif", en: "No active subscription on this account" },
  security: { ar: "الأمان", fr: "Sécurité", en: "Security" },
  changePw: { ar: "إرسال رابط تغيير كلمة المرور", fr: "Envoyer un lien de réinitialisation", en: "Send password reset link" },
  pwSent: { ar: "أرسلنا رابطاً آمناً إلى بريدك 📧", fr: "Lien sécurisé envoyé par e-mail 📧", en: "Secure link sent to your email 📧" },
  signOut: { ar: "تسجيل الخروج", fr: "Se déconnecter", en: "Sign out" },
  signedOut: { ar: "تم تسجيل الخروج بأمان", fr: "Déconnexion réussie", en: "Signed out securely" },
  tooBig: { ar: "الصورة كبيرة جداً (الحد 3 ميغابايت)", fr: "Image trop volumineuse (max 3 Mo)", en: "Image too large (max 3 MB)" },
  notImage: { ar: "الملف يجب أن يكون صورة", fr: "Le fichier doit être une image", en: "File must be an image" },
  failed: { ar: "تعذّر إتمام العملية، حاول مجدداً", fr: "Échec de l'opération, réessayez", en: "Action failed, please try again" },
  referral: { ar: "كود الدعوة", fr: "Code de parrainage", en: "Referral code" },
  reports: { ar: "تقاريري", fr: "Mes rapports", en: "My reports" },
  reportsDesc: {
    ar: "كل فحوصاتك ونقاطك في مكان واحد",
    fr: "Toutes vos analyses et points au même endroit",
    en: "All your scans and points in one place",
  },
};

const Account = () => {
  const { lang, setLang } = useLanguage();
  const navigate = useNavigate();
  const { user, profile, avatarSrc, tier, isPremium, loading, refresh, signOut } = useAccount();
  const tr = (k: keyof typeof L) => L[k][(lang as "ar" | "fr" | "en")] ?? L[k].en;

  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile?.display_name) setName(profile.display_name);
  }, [profile?.display_name]);

  useEffect(() => {
    if (!loading && !user) navigate("/تسجيل-الدخول", { replace: true });
  }, [loading, user, navigate]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  const updateProfile = async (patch: {
    display_name?: string | null;
    avatar_url?: string | null;
    preferred_language?: string;
  }) => {
    const { error } = await supabase.from("profiles").update(patch).eq("user_id", user.id);
    if (error) throw error;
    await refresh();
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({ display_name: name.trim() || null, preferred_language: lang });
      toast.success(tr("saved"));
    } catch {
      toast.error(tr("failed"));
    } finally {
      setSaving(false);
    }
  };

  const pickPreset = async (id: string) => {
    setBusy("avatar");
    try {
      await updateProfile({ avatar_url: `preset:${id}` });
      toast.success(tr("saved"));
    } catch {
      toast.error(tr("failed"));
    } finally {
      setBusy(null);
    }
  };

  const handleUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) return toast.error(tr("notImage"));
    if (file.size > 3 * 1024 * 1024) return toast.error(tr("tooBig"));
    setBusy("avatar");
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${user.id}/avatar-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, contentType: file.type });
      if (upErr) throw upErr;
      const prev = profile?.avatar_url;
      await updateProfile({ avatar_url: `storage:${path}` });
      if (prev?.startsWith("storage:")) await supabase.storage.from("avatars").remove([prev.slice(8)]);
      toast.success(tr("saved"));
    } catch {
      toast.error(tr("failed"));
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removeAvatar = async () => {
    setBusy("avatar");
    try {
      const prev = profile?.avatar_url;
      await updateProfile({ avatar_url: null });
      if (prev?.startsWith("storage:")) await supabase.storage.from("avatars").remove([prev.slice(8)]);
    } catch {
      toast.error(tr("failed"));
    } finally {
      setBusy(null);
    }
  };

  const restore = async () => {
    setBusy("restore");
    try {
      const { data, error } = await supabase.functions.invoke("check-subscription");
      if (error) throw error;
      await refresh();
      if (data?.subscribed) toast.success(tr("restored"));
      else toast.info(tr("noSub"));
    } catch {
      toast.error(tr("failed"));
    } finally {
      setBusy(null);
    }
  };

  const openPortal = async () => {
    setBusy("portal");
    try {
      const { data, error } = await supabase.functions.invoke("customer-portal");
      if (error) throw error;
      if (data?.url) window.open(data.url, "_blank");
      else toast.info(tr("noSub"));
    } catch {
      toast.error(tr("failed"));
    } finally {
      setBusy(null);
    }
  };

  const resetPassword = async () => {
    if (!user.email) return;
    setBusy("pw");
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      toast.success(tr("pwSent"));
    } catch {
      toast.error(tr("failed"));
    } finally {
      setBusy(null);
    }
  };

  const collections = ["classic", "nature", "cosmic"] as const;
  const displayName = profile?.display_name || user.email?.split("@")[0] || "";

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{`${tr("title")} — HalalCheck AI`}</title>
        <meta name="description" content={tr("subtitle")} />
        <meta name="robots" content="noindex" />
      </Helmet>
      <AppHeader />

      <main className="container max-w-2xl px-4 py-6 pb-28">
        {/* Hero */}
        <section className="animate-fade-in mb-6 flex flex-col items-center rounded-3xl border bg-gradient-to-br from-primary/10 via-card to-card p-6 text-center">
          <UserAvatar
            src={avatarSrc}
            avatarUrl={profile?.avatar_url}
            name={displayName}
            email={user.email}
            seed={user.id}
            size={88}
            premium={isPremium}
          />
          <h1 className="mt-4 text-xl font-bold text-foreground">{displayName}</h1>
          <p className="text-xs text-muted-foreground">{user.email}</p>
          <span
            className={cn(
              "mt-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold",
              isPremium
                ? "bg-amber-400/20 text-amber-600 dark:text-amber-400"
                : "bg-secondary text-muted-foreground"
            )}
          >
            {isPremium ? <Crown className="h-3 w-3" /> : <Shield className="h-3 w-3" />}
            {isPremium ? tier.toUpperCase() : tr("free")}
          </span>
          <p className="mt-3 max-w-sm text-[11px] leading-relaxed text-muted-foreground">{tr("subtitle")}</p>
        </section>

        {/* Avatar system */}
        <Card className="mb-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{tr("avatar")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUpload(f);
                }}
              />
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                disabled={busy === "avatar"}
                onClick={() => fileRef.current?.click()}
              >
                {busy === "avatar" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                {tr("upload")}
              </Button>
              {profile?.avatar_url && (
                <Button variant="ghost" size="sm" className="gap-2 text-destructive" onClick={removeAvatar}>
                  <Trash2 className="h-4 w-4" />
                  {tr("remove")}
                </Button>
              )}
            </div>

            {collections.map((c) => (
              <div key={c}>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {COLLECTION_LABELS[c][(lang as "ar" | "fr" | "en")] ?? COLLECTION_LABELS[c].en}
                </div>
                <div className="flex flex-wrap gap-2">
                  {PRESET_AVATARS.filter((a) => a.collection === c).map((a) => {
                    const active = profile?.avatar_url === `preset:${a.id}`;
                    return (
                      <button
                        key={a.id}
                        onClick={() => pickPreset(a.id)}
                        disabled={busy === "avatar"}
                        className={cn(
                          "relative flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br text-lg transition-transform hover:scale-110 active:scale-95",
                          a.gradient,
                          active && "ring-2 ring-primary ring-offset-2 ring-offset-background"
                        )}
                        aria-label={a.id}
                      >
                        {a.emoji}
                        {active && (
                          <span className="absolute -bottom-0.5 -end-0.5 rounded-full bg-primary p-0.5">
                            <Check className="h-2.5 w-2.5 text-primary-foreground" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Profile */}
        <Card className="mb-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{tr("profile")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">{tr("name")}</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">{tr("email")}</label>
              <Input value={user.email ?? ""} disabled />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">{tr("language")}</label>
              <div className="flex flex-wrap gap-2">
                {(["ar", "fr", "en"] as Language[]).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLang(l)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs transition-colors",
                      lang === l
                        ? "border-primary bg-primary/10 font-semibold text-primary"
                        : "text-muted-foreground hover:bg-secondary"
                    )}
                  >
                    {languageNames[l]}
                  </button>
                ))}
              </div>
            </div>
            {profile?.referral_code && (
              <div className="rounded-xl bg-secondary/60 p-3 text-xs">
                <span className="text-muted-foreground">{tr("referral")}: </span>
                <span className="font-mono font-bold text-foreground">{profile.referral_code}</span>
              </div>
            )}
            <Button className="w-full gap-2" onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              {tr("save")}
            </Button>
          </CardContent>
        </Card>

        {/* Reports shortcut */}
        <button
          onClick={() => navigate("/التقارير")}
          className="mb-4 flex w-full items-center gap-3 rounded-2xl border bg-card p-4 text-start transition-colors hover:bg-secondary/60"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <BarChart3 className="h-5 w-5 text-primary" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-foreground">{tr("reports")}</span>
            <span className="block text-xs text-muted-foreground">{tr("reportsDesc")}</span>
          </span>
          <ChevronLeft className="h-5 w-5 shrink-0 text-muted-foreground rtl:rotate-0 ltr:rotate-180" />
        </button>

        {/* Subscription */}
        <Card className="mb-4">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-amber-500" />
              {tr("subscription")}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {isPremium ? (
              <Button variant="outline" className="gap-2" onClick={openPortal} disabled={busy === "portal"}>
                {busy === "portal" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crown className="h-4 w-4" />}
                {tr("manage")}
              </Button>
            ) : (
              <Button className="gap-2" onClick={() => navigate("/الاشتراك")}>
                <Crown className="h-4 w-4" />
                {tr("upgrade")}
              </Button>
            )}
            <Button variant="ghost" className="gap-2" onClick={restore} disabled={busy === "restore"}>
              {busy === "restore" ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              {tr("restore")}
            </Button>
          </CardContent>
        </Card>

        {/* Security */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="h-4 w-4 text-primary" />
              {tr("security")}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-2" onClick={resetPassword} disabled={busy === "pw"}>
              {busy === "pw" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
              {tr("changePw")}
            </Button>
            <Button
              variant="ghost"
              className="gap-2 text-destructive"
              onClick={async () => {
                await signOut();
                toast.success(tr("signedOut"));
                navigate("/", { replace: true });
              }}
            >
              <LogOut className="h-4 w-4" />
              {tr("signOut")}
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Account;
