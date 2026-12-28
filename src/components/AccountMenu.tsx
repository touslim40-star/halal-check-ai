import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAccount } from "@/hooks/useAccount";
import { useLanguage } from "@/contexts/LanguageContext";
import UserAvatar from "@/components/UserAvatar";
import { Crown, History, Heart, LogOut, Settings, Sparkles, Trophy, UserPlus } from "lucide-react";
import { toast } from "sonner";

const L = {
  account: { ar: "حسابي", fr: "Mon compte", en: "My account" },
  signIn: { ar: "تسجيل الدخول", fr: "Se connecter", en: "Sign in" },
  history: { ar: "سجل الفحص", fr: "Historique", en: "Scan history" },
  favorites: { ar: "المفضلة", fr: "Favoris", en: "Favorites" },
  points: { ar: "النقاط والمكافآت", fr: "Points & récompenses", en: "Points & rewards" },
  upgrade: { ar: "الترقية إلى Premium", fr: "Passer à Premium", en: "Upgrade to Premium" },
  settings: { ar: "إعدادات الحساب", fr: "Paramètres du compte", en: "Account settings" },
  signOut: { ar: "تسجيل الخروج", fr: "Se déconnecter", en: "Sign out" },
  signedOut: { ar: "تم تسجيل الخروج بأمان", fr: "Déconnexion réussie", en: "Signed out securely" },
  guest: { ar: "ضيف", fr: "Invité", en: "Guest" },
};

const AccountMenu = () => {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const { user, profile, avatarSrc, tier, isPremium, loading, signOut } = useAccount();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const tr = (k: keyof typeof L) => L[k][(lang as "ar" | "fr" | "en")] ?? L[k].en;

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (loading) {
    return <div aria-hidden="true" className="h-9 w-9 shrink-0 rounded-full bg-secondary" />;
  }

  if (!user) {
    return (
      <Link
        to="/تسجيل-الدخول"
        aria-label={tr("signIn")}
        title={tr("signIn")}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary transition-colors hover:bg-primary/20"
      >
        <UserPlus className="h-4 w-4" />
      </Link>
    );
  }

  const name = profile?.display_name || user.email?.split("@")[0] || tr("guest");

  const items = [
    { to: "/سجل-الفحص", icon: History, label: tr("history") },
    { to: "/المفضلة", icon: Heart, label: tr("favorites") },
    { to: "/النقاط", icon: Trophy, label: tr("points") },
    { to: "/الحساب", icon: Settings, label: tr("settings") },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={tr("account")}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform active:scale-95"
      >
        <UserAvatar
          src={avatarSrc}
          avatarUrl={profile?.avatar_url}
          name={name}
          email={user.email}
          seed={user.id}
          size={34}
          premium={isPremium}
        />
      </button>

      {open && (
        <div className="animate-scale-in absolute end-0 top-full z-50 mt-2 w-64 origin-top overflow-hidden rounded-2xl border bg-card shadow-xl">
          <div className="flex items-center gap-3 border-b bg-gradient-to-br from-primary/10 to-transparent p-4">
            <UserAvatar
              src={avatarSrc}
              avatarUrl={profile?.avatar_url}
              name={name}
              email={user.email}
              seed={user.id}
              size={44}
              premium={isPremium}
            />
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-foreground">{name}</div>
              <div className="truncate text-[11px] text-muted-foreground">{user.email}</div>
              {isPremium && (
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  <Crown className="h-2.5 w-2.5" />
                  {tier.toUpperCase()}
                </span>
              )}
            </div>
          </div>

          <nav className="p-1">
            {items.map((it) => (
              <Link
                key={it.to}
                to={it.to}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-secondary"
              >
                <it.icon className="h-4 w-4 text-muted-foreground" />
                {it.label}
              </Link>
            ))}

            {!isPremium && (
              <Link
                to="/الاشتراك"
                onClick={() => setOpen(false)}
                className="mt-1 flex items-center gap-3 rounded-xl bg-gradient-to-r from-amber-400/20 to-amber-500/10 px-3 py-2.5 text-sm font-semibold text-amber-700 transition-colors hover:from-amber-400/30 dark:text-amber-400"
              >
                <Sparkles className="h-4 w-4" />
                {tr("upgrade")}
              </Link>
            )}

            <button
              onClick={async () => {
                setOpen(false);
                await signOut();
                toast.success(tr("signedOut"));
                navigate("/", { replace: true });
              }}
              className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-destructive transition-colors hover:bg-destructive/10"
            >
              <LogOut className="h-4 w-4" />
              {tr("signOut")}
            </button>
          </nav>
        </div>
      )}
    </div>
  );
};

export default AccountMenu;
