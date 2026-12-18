import { render, cleanup, act } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import MonetagAds, { canLoadMonetag, MONETAG_SCRIPT_ID, MONETAG_ZONES } from "./MonetagAds";

const premium = vi.hoisted(() => ({ loading: false, isPremium: false }));
vi.mock("@/hooks/usePremium", () => ({ usePremium: () => premium }));

afterEach(() => {
  cleanup();
  MONETAG_ZONES.forEach(({ id }) => document.getElementById(id)?.remove());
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
  it("loads both supplied zones once after consent, including remounts", () => {
    vi.stubGlobal("location", { hostname: "halal-check-insight.lovable.app", reload: vi.fn() });
    const first = render(<MonetagAds />);
    MONETAG_ZONES.forEach(({ id }) => expect(document.getElementById(id)).toBeNull());
    act(() => {
      localStorage.setItem("halalcheck-cookies", "accepted");
      window.dispatchEvent(new Event("halalcheck-consent-change"));
    });
    MONETAG_ZONES.forEach(({ id, zone, src }) => {
      const tag = document.getElementById(id) as HTMLScriptElement;
      expect(tag.dataset.zone).toBe(zone);
      expect(tag.src).toBe(src);
    });
    expect(document.getElementById(MONETAG_SCRIPT_ID)).not.toBeNull();
    first.unmount();
    render(<MonetagAds />);
    MONETAG_ZONES.forEach(({ id }) => {
      expect(document.querySelectorAll(`#${id}`)).toHaveLength(1);
    });
  });
  it("clears the ad document when the account becomes Premium", () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { hostname: "halal-check-insight.lovable.app", reload });
    localStorage.setItem("halalcheck-cookies", "accepted");
    const view = render(<MonetagAds />);
    premium.isPremium = true;
    view.rerender(<MonetagAds />);
    MONETAG_ZONES.forEach(({ id }) => expect(document.getElementById(id)).toBeNull());
    expect(reload).toHaveBeenCalledOnce();
  });
});