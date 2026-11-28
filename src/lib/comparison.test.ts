import { describe, expect, it } from "vitest";
import { parseComparisonRequest, parseDraftRequest } from "./comparison";

describe("parseComparisonRequest (mock API validation)", () => {
  const valid = {
    age_range: "35-44",
    zip: "02134",
    attribution: { utm_source: "google", utm_campaign: "age", click_id: "c1", extra: "dropped" },
    session_id: "s1",
    landing_variant: "clearlane-age-v1",
    attempt: 2,
  };

  it("accepts a well-formed payload and keeps the ZIP as a string", () => {
    const result = parseComparisonRequest(valid);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.zip).toBe("02134");
      expect(result.value.attribution).toEqual({ utm_source: "google", utm_campaign: "age", click_id: "c1" });
    }
  });

  it("rejects an unknown age range", () => {
    expect(parseComparisonRequest({ ...valid, age_range: "55-65" }).ok).toBe(false);
  });

  it("rejects a numeric ZIP (which would have lost its leading zero)", () => {
    expect(parseComparisonRequest({ ...valid, zip: 2134 }).ok).toBe(false);
  });

  it("rejects non-objects", () => {
    expect(parseComparisonRequest(null).ok).toBe(false);
    expect(parseComparisonRequest("x").ok).toBe(false);
  });
});

describe("draft ids on the final request", () => {
  const base = { age_range: "35-44", zip: "02134", attempt: 1 };
  it("keeps a well-formed draft id so the draft and the comparison can be joined", () => {
    const result = parseComparisonRequest({ ...base, draft_id: "DRF-1A2B3C4D" });
    expect(result.ok && result.value.draft_id).toBe("DRF-1A2B3C4D");
  });
  it("drops a malformed one", () => {
    const result = parseComparisonRequest({ ...base, draft_id: "<script>" });
    expect(result.ok && "draft_id" in result.value).toBe(false);
  });
});

describe("parseDraftRequest (early capture)", () => {
  it("accepts an age range with attribution", () => {
    const result = parseDraftRequest({ age_range: "45-54", attribution: { utm_source: "google" }, session_id: "s1" });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toMatchObject({ age_range: "45-54", attribution: { utm_source: "google" } });
  });

  it("only ever keeps the age range: a ZIP or anything else is dropped", () => {
    const result = parseDraftRequest({ age_range: "45-54", zip: "02134", email: "a@b.c" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect("zip" in result.value).toBe(false);
      expect("email" in result.value).toBe(false);
    }
  });

  it("rejects a missing or unknown age range", () => {
    expect(parseDraftRequest({}).ok).toBe(false);
    expect(parseDraftRequest({ age_range: "55-65" }).ok).toBe(false);
    expect(parseDraftRequest(null).ok).toBe(false);
  });
});
