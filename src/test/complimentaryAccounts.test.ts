import { describe, expect, it } from "vitest";
import { isComplimentaryAccount } from "../../supabase/functions/check-subscription/complimentary";

describe("owner-granted VIP accounts", () => {
  it("does not grant complimentary VIP to the removed account", () => {
    expect(isComplimentaryAccount("toumoh15@gmail.com", "08e824e9-e346-423f-ad0c-7837517a79e4")).toBe(false);
  });

  it.each([
    ["toumoh94@gmail.com", "d4884871-1366-49c9-bd15-e18934aaebff"],
    ["touslim40@gmail.com", "496e4410-e875-455f-a6fe-d797adf41b85"],
    ["tounassi40@gmail.com", "3060c897-cba7-4e96-933b-9def6600fa1f"],
  ])(
    "preserves complimentary VIP for the original owner of %s", (email, userId) => {
      expect(isComplimentaryAccount(email, userId)).toBe(true);
      expect(isComplimentaryAccount(email, "impostor-account")).toBe(false);
    },
  );
});