import { describe, it, expect } from "vitest";
import { canAddSite, parsePlan, getPlan } from "@/lib/plans";

describe("plans", () => {
  it("Free allows only 1 website", () => {
    expect(canAddSite("Free", 0)).toBe(true);
    expect(canAddSite("Free", 1)).toBe(false);
  });
  it("Pro allows 10 websites", () => {
    expect(canAddSite("Pro", 9)).toBe(true);
    expect(canAddSite("Pro", 10)).toBe(false);
  });
  it("Business is unlimited", () => {
    expect(canAddSite("Business", 500)).toBe(true);
  });
  it("unknown plan from a link falls back to Free", () => {
    expect(parsePlan("hacker")).toBe("Free");
    expect(parsePlan("pro")).toBe("Pro");
  });
  it("Free costs nothing", () => {
    expect(getPlan("Free").priceKes).toBe(0);
  });
});
