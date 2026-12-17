import { render, cleanup, act } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import MonetagAds, { canLoadMonetag, MONETAG_SCRIPT_ID } from "./MonetagAds";

const premium = vi.hoisted(() => ({ loading: false, isPremium: false }));
vi.mock("@/hooks/usePremium", () => ({ usePremium: () => premium }));

afterEach(() => {
  cleanup();
  document.getElementById(MONETAG_SCRIPT_ID)?.remove();
  localStorage.clear();
  vi.unstubAllGlobals();
  premium.loading = false;
  premium.isPremium = false;
});

describe("Monetag eligibility", () => {
  it("blocks Premium and VIP, and waits for subscription checks", () => {
    expect(canLoadMonetag("halal-check-insight.lovable.app", false, true, "accepted")).toBe(false);
    expect(canLoadMonetag("halal-check-insight.lovable.app", true, false, "accepted")).toBe(false);
  });
  it("requires explicit consent", () => {
    for (const consent of [null, "declined"]) {
      expect(canLoadMonetag("halal-check-insight.lovable.app", false, false, consent)).toBe(false);
    }
    expect(canLoadMonetag("halal-check-insight.lovable.app", false, false, "accepted")).toBe(true);
  });
  it("never runs real ads on local or preview hosts", () => {
    for (const host of ["localhost", "id-preview--53553298.lovable.app", "id-preview-6--53553298.lovable.app", "preview-abc--test.lovable.app", "live--53553298-748d-4d24-bd3c-bcdeca61de7e.workspace.lovable.app"]) {
      expect(canLoadMonetag(host, false, false, "accepted")).toBe(false);
    }
  });
  it("loads the supplied zone once after consent, including remounts", () => {
    vi.stubGlobal("location", { hostname: "halal-check-insight.lovable.app", reload: vi.fn() });
    const first = render(<MonetagAds />);
    expect(document.getElementById(MONETAG_SCRIPT_ID)).toBeNull();
    act(() => {
      localStorage.setItem("halalcheck-cookies", "accepted");
      window.dispatchEvent(new Event("halalcheck-consent-change"));
    });
    const tag = document.getElementById(MONETAG_SCRIPT_ID) as HTMLScriptElement;
    expect(tag.dataset.zone).toBe("12515037");
    expect(tag.src).toBe("https://nap5k.com/tag.min.js");
    first.unmount();
    render(<MonetagAds />);
    expect(document.querySelectorAll(`#${MONETAG_SCRIPT_ID}`)).toHaveLength(1);
  });
  it("clears the ad document when the account becomes Premium", () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { hostname: "halal-check-insight.lovable.app", reload });
    localStorage.setItem("halalcheck-cookies", "accepted");
    const view = render(<MonetagAds />);
    premium.isPremium = true;
    view.rerender(<MonetagAds />);
    expect(document.getElementById(MONETAG_SCRIPT_ID)).toBeNull();
    expect(reload).toHaveBeenCalledOnce();
  });
});