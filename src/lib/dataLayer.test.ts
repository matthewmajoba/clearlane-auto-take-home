import { describe, expect, it } from "vitest";
import { toDataLayerEntry } from "./dataLayer";

const base = {
  page_path: "/compare",
  session_id: "s-1",
  landing_variant: "clearlane-age-v1-b",
  attribution: { utm_source: "google", utm_campaign: "age_test_q4", click_id: "clk_1" },
};

describe("toDataLayerEntry", () => {
  it("flattens attribution and the variant so each is one GTM variable", () => {
    const entry = toDataLayerEntry({ ...base, event: "age_selected", properties: { step: 1, is_change: false, source: "landing" } });
    expect(entry).toMatchObject({
      event: "age_selected",
      landing_variant: "clearlane-age-v1-b",
      utm_source: "google",
      utm_campaign: "age_test_q4",
      click_id: "clk_1",
      source: "landing",
    });
  });

  it("resets keys from earlier events, since GTM merges pushes", () => {
    const entry = toDataLayerEntry({ ...base, event: "comparison_started", properties: { attempt: 2, comparison_id: "CMP-1" } });
    expect("reason" in entry && entry.reason).toBe(undefined);
    expect("error_code" in entry && entry.error_code).toBe(undefined);
  });

  it("gives the conversion a dedupe id taken from the API's comparison id", () => {
    const entry = toDataLayerEntry({ ...base, event: "comparison_started", properties: { attempt: 1, comparison_id: "CMP-ABCD1234" } });
    expect(entry.conversion_id).toBe("CMP-ABCD1234");
    const other = toDataLayerEntry({ ...base, event: "age_selected", properties: { step: 1 } });
    expect(other.conversion_id).toBeUndefined();
  });

  it("uses null, not a missing key, when there's no campaign", () => {
    const entry = toDataLayerEntry({ ...base, attribution: {}, event: "landing_page_viewed", properties: {} });
    expect(entry.utm_source).toBeNull();
    expect(entry.click_id).toBeNull();
  });
});
