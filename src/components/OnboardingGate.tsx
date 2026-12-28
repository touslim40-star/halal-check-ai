import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * First-run language gate.
 * Returning users with a saved interface language continue normally.
 * New users are sent to onboarding, where language selection is the first screen.
 */
export default function OnboardingGate() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.pathname === "/onboarding") return;

    let hasChosenLanguage = false;
    try {
      hasChosenLanguage = Boolean(localStorage.getItem("halalcheck-lang"));
    } catch {
      // If storage is unavailable, keep the app usable and don't create a redirect loop.
      hasChosenLanguage = true;
    }

    if (!hasChosenLanguage) {
      navigate("/onboarding", { replace: true, state: { returnTo: location.pathname } });
    }
  }, [location.pathname, navigate]);

  return null;
}
