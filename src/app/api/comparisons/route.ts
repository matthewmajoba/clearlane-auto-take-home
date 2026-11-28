import { MOCK_SCENARIO_HEADER, parseComparisonRequest, type ComparisonResponse } from "@/lib/comparison";

/**
 * Mock "start comparison" endpoint. Nothing is stored or forwarded; it only
 * validates the payload, waits to simulate network latency, and answers.
 *
 * Send the header `x-mock-scenario: error` to get a 503 (the landing page
 * does this when `?mock_error=once|always` is set or the debug panel asks).
 */
const LATENCY_MS = 700;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error_code: "bad_request", message: "Invalid JSON." }, 400);
  }

  const parsed = parseComparisonRequest(body);
  await wait(LATENCY_MS);

  if (!parsed.ok) {
    return json({ ok: false, error_code: "validation_failed", message: parsed.message }, 422);
  }

  if (request.headers.get(MOCK_SCENARIO_HEADER) === "error") {
    return json(
      { ok: false, error_code: "service_unavailable", message: "Simulated outage from the mock API." },
      503,
    );
  }

  const comparisonId = `CMP-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  return json({ ok: true, comparison_id: comparisonId }, 201);
}

function json(body: ComparisonResponse, status: number) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}
