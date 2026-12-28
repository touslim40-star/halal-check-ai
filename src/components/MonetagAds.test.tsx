import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import MonetagAds, { canLoadMonetag, MONETAG_SCRIPT_ID, MONETAG_ZONES } from "./MonetagAds";

afterEach(() => {
  cleanup();
  document.querySelectorAll('[id^="monetag-"], script[src*="monetag"]').forEach((node) => node.remove());
});

describe("Monetag removal", () => {
  it("keeps every ad zone disabled", () => {
    expect(MONETAG_ZONES).toEqual([]);
    expect(MONETAG_SCRIPT_ID).toBe("");
    expect(canLoadMonetag()).toBe(false);
  });

  it("renders no advertising markup or scripts", () => {
    const { container } = render(<MonetagAds />);
    expect(container).toBeEmptyDOMElement();
    expect(document.querySelector('script[src*="monetag"]')).toBeNull();
    expect(document.querySelector('[id^="monetag-"]')).toBeNull();
  });
});
