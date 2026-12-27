import HalalGuides from "./pages/HalalGuides";
import VerifyCertificate from "./pages/VerifyCertificate";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Index from "./pages/Index";
import Education from "./pages/Education";
import WhyInspect from "./pages/WhyInspect";
import NotFound from "./pages/NotFound";
import BottomNav from "./components/BottomNav";
import CookieConsent from "./components/CookieConsent";
import Footer from "./components/Footer";
import IngredientPage from "./pages/IngredientPage";
import IngredientsList from "./pages/IngredientsList";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfUse from "./pages/TermsOfUse";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import FAQ from "./pages/FAQ";
import Disclaimer from "./pages/Disclaimer";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Auth from "./pages/Auth";
import Pricing from "./pages/Pricing";
import Gamification from "./pages/Gamification";
import ScanHistory from "./pages/ScanHistory";
import Reports from "./pages/Reports";
import Community from "./pages/Community";
import MohammedAI from "./pages/MohammedAI";
import IslamicServices from "./pages/IslamicServices";
import HalalDirectory from "./pages/HalalDirectory";
import DailyRewards from "./pages/DailyRewards";
import MoreHub from "./pages/MoreHub";
import HalalSearch from "./pages/HalalSearch";
import ResetPassword from "./pages/ResetPassword";
import Onboarding from "./pages/Onboarding";
import Account from "./pages/Account";
import OnboardingGate from "./components/OnboardingGate";
import LivingBackground from "./components/LivingBackground";
import AppErrorBoundary from "./components/AppErrorBoundary";
import NetworkStatus from "./components/NetworkStatus";
import ProductCompare from "./pages/ProductCompare";
import SmartBasket from "./pages/SmartBasket";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <HelmetProvider>
      <ThemeProvider>
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <AppErrorBoundary>
              <NetworkStatus />
              <LivingBackground />
              <OnboardingGate />
              <Routes>
                <Route path="/onboarding" element={<Onboarding />} />
                <Route path="/" element={<Index />} />
                <Route path="/education" element={<Education />} />
                <Route path="/تعليم" element={<Education />} />
                <Route path="/why-inspect" element={<WhyInspect />} />
                <Route path="/لماذا-الفحص" element={<WhyInspect />} />
                
                {/* Ingredient pages */}
                <Route path="/قائمة-المكونات" element={<IngredientsList />} />
                <Route path="/المضافات-الغذائية" element={<IngredientsList />} />
                <Route path="/دليل-المضافات" element={<IngredientsList />} />
                <Route path="/قائمة-E-numbers" element={<IngredientsList />} />
                <Route path="/halal-guides" element={<HalalGuides />} />
                <Route path="/halal-guides/:slug" element={<HalalGuides />} />
                <Route path="/verify/:token" element={<VerifyCertificate />} />
                <Route path="/:slug" element={<IngredientPage />} />
                
                {/* Blog */}
                <Route path="/مقالات" element={<Blog />} />
                <Route path="/مدونة" element={<Blog />} />
                <Route path="/مقالات/:slug" element={<BlogPost />} />
                
                {/* Legal & Info */}
                <Route path="/سياسة-الخصوصية" element={<PrivacyPolicy />} />
                <Route path="/شروط-الاستخدام" element={<TermsOfUse />} />
                <Route path="/من-نحن" element={<AboutUs />} />
                <Route path="/اتصل-بنا" element={<ContactUs />} />
                <Route path="/الاسئلة-الشائعة" element={<FAQ />} />
                <Route path="/مساعدة" element={<FAQ />} />
                <Route path="/الدعم" element={<FAQ />} />
                <Route path="/إخلاء-المسؤولية" element={<Disclaimer />} />
                
                {/* Auth & User */}
                <Route path="/تسجيل-الدخول" element={<Auth />} />
                <Route path="/انشاء-حساب" element={<Auth />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/اعادة-كلمة-المرور" element={<ResetPassword />} />
                <Route path="/الحساب" element={<Account />} />
                <Route path="/account" element={<Account />} />
                <Route path="/profile" element={<Account />} />
                <Route path="/الاشتراك" element={<Pricing />} />
                <Route path="/مقارنة-المنتجات" element={<ProductCompare />} />
                <Route path="/compare" element={<ProductCompare />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/upgrade" element={<Pricing />} />
                <Route path="/النقاط" element={<Gamification />} />
                <Route path="/سجل-الفحص" element={<ScanHistory />} />
                <Route path="/التقارير" element={<Reports />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/المفضلة" element={<ScanHistory />} />
                <Route path="/المجتمع" element={<Community />} />
                <Route path="/المرافق-الذكي" element={<MohammedAI />} />
                <Route path="/سلة-الحلال" element={<SmartBasket />} />
                <Route path="/محمد-ai" element={<MohammedAI />} />
                <Route path="/مساعد-ذكي" element={<MohammedAI />} />
                <Route path="/chat" element={<MohammedAI />} />
                <Route path="/لوحة-التحكم" element={<Gamification />} />
                <Route path="/خدمات-إسلامية" element={<IslamicServices />} />
                <Route path="/مواقيت-الصلاة" element={<IslamicServices />} />
                <Route path="/القبلة" element={<IslamicServices />} />
                <Route path="/أذكار" element={<IslamicServices />} />
                <Route path="/دليل-الحلال-حولك" element={<HalalDirectory />} />
                <Route path="/مطاعم-حلال" element={<HalalDirectory />} />
                <Route path="/المكافآت" element={<DailyRewards />} />
                <Route path="/التحديات" element={<DailyRewards />} />
                <Route path="/عجلة-الحظ" element={<DailyRewards />} />
                <Route path="/المزيد" element={<MoreHub />} />
                
                {/* Global Halal Search Engine */}
                <Route path="/search" element={<HalalSearch />} />
                <Route path="/halal-search" element={<HalalSearch />} />
                <Route path="/recherche-halal" element={<HalalSearch />} />
                <Route path="/محرك-البحث-الحلال" element={<HalalSearch />} />
                <Route path="/بحث-حلال" element={<HalalSearch />} />

                {/* SEO aliases */}
                <Route path="/افحص-الان" element={<Index />} />
                <Route path="/فحص-منتج" element={<Index />} />
                <Route path="/فحص-المنتجات" element={<Index />} />
                <Route path="/تحليل-المكونات" element={<Index />} />
                <Route path="/حلال-ام-حرام" element={<Index />} />
                <Route path="/تحقق-من-منتج" element={<Index />} />
                <Route path="/دليل-الحلال" element={<Education />} />
                <Route path="/تعلم-الحلال" element={<Education />} />
                <Route path="/اساسيات-الحلال" element={<Education />} />
                <Route path="/شرح-المكونات" element={<Education />} />
                <Route path="/كيف-تعرف-الحلال" element={<Education />} />
                <Route path="/نصائح-الحلال" element={<Education />} />
                <Route path="/دليل-الشراء" element={<Education />} />
                <Route path="/غذاء-آمن" element={<Education />} />
                <Route path="/دليل-المسلم" element={<Education />} />
                <Route path="/التوعية-بالحلال" element={<Education />} />
                <Route path="/كيف-تقرأ-المكونات" element={<Education />} />
                <Route path="/قراءة-الملصقات" element={<Education />} />
                <Route path="/تغذية-حلال" element={<Education />} />
                <Route path="/سلامة-الغذاء" element={<Education />} />
                <Route path="/الحلال-العالمي" element={<Education />} />
                <Route path="/معايير-الحلال" element={<Education />} />
                <Route path="/شهادات-الحلال" element={<Education />} />
                <Route path="/علم-الحلال" element={<Education />} />
                <Route path="/مكونات-حرام" element={<Education />} />
                <Route path="/مكونات-مشكوك-فيها" element={<Education />} />
                <Route path="/تحليل-الغذاء" element={<Education />} />
                <Route path="/افضل-منتجات-حلال" element={<Education />} />
                
                <Route path="*" element={<NotFound />} />
              </Routes>
              <Footer />
              <BottomNav />
              <CookieConsent />
              </AppErrorBoundary>
            </BrowserRouter>
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </HelmetProvider>
  </QueryClientProvider>
);

export default App;
