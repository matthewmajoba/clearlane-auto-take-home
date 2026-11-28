import { parseDraftRequest, type DraftResponse } from "@/lib/comparison";

/**
 * Mock early-capture endpoint: called in the background the moment an age
 * range is chosen. Nothing is stored; it validates the body and returns a
 * draft id (the same one again when updating an earlier draft).
 *
 * In production this is where an abandoned visit becomes a server-side
 * record: "clicked the ad, chose 45–54, didn't finish", by campaign.
 */
const LATENCY_MS = 150;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error_code: "bad_request", message: "Invalid JSON." }, 400);
  }

  const parsed = parseDraftRequest(body);
  await wait(LATENCY_MS);
  if (!parsed.ok) return json({ ok: false, error_code: "validation_failed", message: parsed.message }, 422);

  const draftId = parsed.value.draft_id ?? `DRF-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  return json({ ok: true, draft_id: draftId }, parsed.value.draft_id ? 200 : 201);
}

function json(body: DraftResponse, status: number) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}
