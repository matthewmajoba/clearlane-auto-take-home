import { describe, expect, it } from "vitest";
import { validateZip } from "./zip";

describe("validateZip", () => {
  it.each(["02134", "00501", "90210", " 10001 "])("accepts %s and keeps leading zeros", (input) => {
    const result = validateZip(input);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.zip).toBe(input.trim());
      expect(result.zip).toHaveLength(5);
    }
  });

  it.each([
    ["", "empty"],
    ["   ", "empty"],
    ["0213", "wrong_length"],
    ["021345", "wrong_length"],
    ["02a34", "non_numeric"],
    ["02134-1234", "non_numeric"],
    ["00000", "invalid"],
  ])("rejects %j as %s with a message", (input, reason) => {
    const result = validateZip(input);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe(reason);
      expect(result.message.length).toBeGreaterThan(10);
    }
  });

  it("tells people how many digits they entered", () => {
    const result = validateZip("021");
    expect(!result.ok && result.message).toContain("3 digits");
  });
});
