/**
 * Age ranges for the campaign landing page.
 *
 * The reference page used "55-65" and "65+", so a 65-year-old fit two
 * buttons. These ranges are contiguous and non-overlapping (see
 * ageRanges.test.ts), and each has a spoken label for screen readers so
 * "18–24" isn't read as "eighteen dash twenty-four".
 */
export const AGE_RANGES = [
  { id: "18-24", label: "18–24", spoken: "18 to 24", min: 18, max: 24 },
  { id: "25-34", label: "25–34", spoken: "25 to 34", min: 25, max: 34 },
  { id: "35-44", label: "35–44", spoken: "35 to 44", min: 35, max: 44 },
  { id: "45-54", label: "45–54", spoken: "45 to 54", min: 45, max: 54 },
  { id: "55-64", label: "55–64", spoken: "55 to 64", min: 55, max: 64 },
  { id: "65-plus", label: "65+", spoken: "65 or older", min: 65, max: null },
] as const;

export type AgeRange = (typeof AGE_RANGES)[number];
export type AgeRangeId = AgeRange["id"];

export function isAgeRangeId(value: unknown): value is AgeRangeId {
  return AGE_RANGES.some((range) => range.id === value);
}

export function getAgeRange(id: AgeRangeId): AgeRange {
  const range = AGE_RANGES.find((r) => r.id === id);
  if (!range) throw new Error(`Unknown age range: ${id}`);
  return range;
}

/** Returns the single range that contains an age, or undefined below 18. */
export function rangeForAge(age: number): AgeRange | undefined {
  return AGE_RANGES.find((r) => age >= r.min && (r.max === null || age <= r.max));
}
