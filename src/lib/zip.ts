export type ZipErrorReason = "empty" | "non_numeric" | "wrong_length" | "invalid";

export type ZipValidation =
  | { ok: true; zip: string }
  | { ok: false; reason: ZipErrorReason; message: string };

/**
 * Validates a US ZIP code. The value is always kept as a string so leading
 * zeros (e.g. 02134 in Boston, 00501 in Holtsville NY) are never lost.
 */
export function validateZip(input: string): ZipValidation {
  const value = input.trim();

  if (value.length === 0) {
    return { ok: false, reason: "empty", message: "Enter your 5-digit ZIP code to continue." };
  }
  if (!/^\d+$/.test(value)) {
    return {
      ok: false,
      reason: "non_numeric",
      message: "ZIP codes use numbers only, for example 02134.",
    };
  }
  if (value.length !== 5) {
    const digits = value.length === 1 ? "1 digit" : `${value.length} digits`;
    return {
      ok: false,
      reason: "wrong_length",
      message: `ZIP codes have 5 digits. You've entered ${digits}.`,
    };
  }
  if (value === "00000") {
    return { ok: false, reason: "invalid", message: "Enter a valid 5-digit ZIP code." };
  }
  return { ok: true, zip: value };
}
