import { describe, expect, it } from "vitest";
import { isComplimentaryAccount } from "../../supabase/functions/check-subscription/complimentary";

describe("owner-granted VIP accounts", () => {
  it("does not grant complimentary VIP to the removed account", () => {
    expect(isComplimentaryAccount("toumoh15@gmail.com")).toBe(false);
  });

  it.each(["toumoh94@gmail.com", "touslim40@gmail.com", "tounassi40@gmail.com"])(
    "preserves complimentary VIP for %s", (email) => {
      expect(isComplimentaryAccount(email)).toBe(true);
    },
  );
});