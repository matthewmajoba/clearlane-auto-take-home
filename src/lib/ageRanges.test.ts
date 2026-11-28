import { describe, expect, it } from "vitest";
import { AGE_RANGES, rangeForAge } from "./ageRanges";

describe("AGE_RANGES", () => {
  it("is contiguous and non-overlapping from 18 upward", () => {
    expect(AGE_RANGES[0].min).toBe(18);
    for (let i = 1; i < AGE_RANGES.length; i++) {
      const previous = AGE_RANGES[i - 1];
      expect(previous.max).not.toBeNull();
      expect(AGE_RANGES[i].min).toBe((previous.max as number) + 1);
    }
    expect(AGE_RANGES.at(-1)?.max).toBeNull();
  });

  it("puts every age from 18 to 110 in exactly one range", () => {
    for (let age = 18; age <= 110; age++) {
      const matches = AGE_RANGES.filter((r) => age >= r.min && (r.max === null || age <= r.max));
      expect(matches, `age ${age}`).toHaveLength(1);
    }
  });

  it("places boundary ages where you'd expect", () => {
    expect(rangeForAge(24)?.id).toBe("18-24");
    expect(rangeForAge(25)?.id).toBe("25-34");
    expect(rangeForAge(64)?.id).toBe("55-64");
    expect(rangeForAge(65)?.id).toBe("65-plus");
    expect(rangeForAge(17)).toBeUndefined();
  });
});
