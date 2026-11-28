import { describe, expect, it } from "vitest";
import {
  ATTRIBUTION_STORAGE_KEY,
  parseAttribution,
  resolveAttribution,
  sanitizeAttribution,
  withAttribution,
} from "./attribution";

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  clear() {
    this.map.clear();
  }
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  key(index: number) {
    return [...this.map.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
  setItem(key: string, value: string) {
    this.map.set(key, value);
  }
}

describe("parseAttribution", () => {
  it("keeps only the three supported keys", () => {
    expect(
      parseAttribution("?utm_source=google&utm_campaign=age_q4&click_id=abc123&utm_medium=cpc&mock_error=once"),
    ).toEqual({ utm_source: "google", utm_campaign: "age_q4", click_id: "abc123" });
  });

  it("decodes values and drops blanks", () => {
    expect(parseAttribution("?utm_source=&utm_campaign=Age%20Test%20%2F%20Q4&click_id=%20%20")).toEqual({
      utm_campaign: "Age Test / Q4",
    });
  });

  it("caps very long values", () => {
    const long = "x".repeat(500);
    expect(parseAttribution(`?click_id=${long}`).click_id).toHaveLength(200);
  });
});

describe("withAttribution", () => {
  const attribution = { utm_source: "google", utm_campaign: "age q4", click_id: "abc&123" };

  it("returns the href unchanged when there is nothing to add", () => {
    expect(withAttribution("/compare", {})).toBe("/compare");
  });

  it("appends and encodes params", () => {
    expect(withAttribution("/compare", attribution)).toBe(
      "/compare?utm_source=google&utm_campaign=age+q4&click_id=abc%26123",
    );
  });

  it("keeps existing query params and the hash", () => {
    expect(withAttribution("/compare?step=1#start", { click_id: "c1" })).toBe("/compare?step=1&click_id=c1#start");
  });

  it("does not overwrite a param already on the href", () => {
    expect(withAttribution("/compare?utm_source=email", { utm_source: "google" })).toBe("/compare?utm_source=email");
  });
});

describe("resolveAttribution", () => {
  it("uses URL params and saves them for the session", () => {
    const storage = new MemoryStorage();
    expect(resolveAttribution("?utm_source=google&click_id=a1", storage)).toEqual({
      utm_source: "google",
      click_id: "a1",
    });
    expect(JSON.parse(storage.getItem(ATTRIBUTION_STORAGE_KEY)!)).toEqual({ utm_source: "google", click_id: "a1" });
  });

  it("falls back to the saved values on later pages without params", () => {
    const storage = new MemoryStorage();
    resolveAttribution("?utm_source=google&utm_campaign=age&click_id=a1", storage);
    expect(resolveAttribution("", storage)).toEqual({ utm_source: "google", utm_campaign: "age", click_id: "a1" });
  });

  it("replaces the whole set when a new campaign arrives (no mixing)", () => {
    const storage = new MemoryStorage();
    resolveAttribution("?utm_source=google&utm_campaign=age&click_id=a1", storage);
    expect(resolveAttribution("?utm_source=bing", storage)).toEqual({ utm_source: "bing" });
    expect(resolveAttribution("", storage)).toEqual({ utm_source: "bing" });
  });

  it("survives missing or corrupted storage", () => {
    expect(resolveAttribution("?click_id=a1", null)).toEqual({ click_id: "a1" });
    const storage = new MemoryStorage();
    storage.setItem(ATTRIBUTION_STORAGE_KEY, "{not json");
    expect(resolveAttribution("", storage)).toEqual({});
  });
});

describe("sanitizeAttribution", () => {
  it("rejects non-string and unknown fields", () => {
    expect(sanitizeAttribution({ utm_source: 42, click_id: "ok", evil: "x" })).toEqual({ click_id: "ok" });
    expect(sanitizeAttribution("nope")).toEqual({});
  });
});
