import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ONBOARD_KEY } from "@/pages/Onboarding";

/**
 * Redirects first-time visitors to /onboarding.
 * Skips: onboarding route itself, auth routes, and reset-password.
 */
const SKIP_PATHS = [
  "/onboarding",
  "/تسجيل-الدخول",
  "/انشاء-حساب",
  "/reset-password",
  "/اعادة-كلمة-المرور",
];

export default function OnboardingGate() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let done = "0";
    try { done = localStorage.getItem(ONBOARD_KEY) || "0"; } catch {}
    if (done === "1") return;
    if (SKIP_PATHS.some((p) => location.pathname.startsWith(p))) return;
    navigate("/onboarding", { replace: true });
  }, [location.pathname, navigate]);

  return null;
}
