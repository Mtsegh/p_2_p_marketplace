import { describe, expect, it } from "vitest";
import {
  fromMinorUnits,
  formatMoney,
  isValidAmount,
  toMinorUnits,
} from "./money";

describe("money helpers", () => {
  it("converts major units to integer minor units once", () => {
    expect(toMinorUnits("450.00")).toBe(45000);
    expect(toMinorUnits("0.1")).toBe(10);
    expect(toMinorUnits("12.345")).toBe(1235);
    expect(Number.isInteger(toMinorUnits("19.99"))).toBe(true);
  });

  it("renders minor units back to an editable major-unit string", () => {
    expect(fromMinorUnits(45000)).toBe("450.00");
    expect(fromMinorUnits(10)).toBe("0.10");
  });

  it("formats with the supplied currency", () => {
    expect(formatMoney(45000, "USD")).toBe("$450.00");
    expect(formatMoney(45_000_000, "NGN")).toContain("₦450,000.00");
  });

  it("accepts blank, positive and decimal amounts but rejects bad values", () => {
    expect(isValidAmount("")).toBe(true);
    expect(isValidAmount("0")).toBe(true);
    expect(isValidAmount("19.99")).toBe(true);
    expect(isValidAmount("abc")).toBe(false);
    expect(isValidAmount("-1")).toBe(false);
  });
});
