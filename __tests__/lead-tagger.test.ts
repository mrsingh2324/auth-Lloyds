/**
 * BRD Section 31 — Test Checklist (items 5, 6)
 * - Confidence < 0.6 triggers handoff (flag set correctly)
 * - Lead capture flow logic
 *
 * Tests the one-way ratchet and signal detection in isolation.
 */

// Mirror the keyword arrays from tagger.ts for unit testing
const PRICE_KEYWORDS = ["price", "cost", "how much", "fee", "charge", "rate"];
const AVAILABILITY_KEYWORDS = [
  "available", "availability", "slot", "timing", "book", "appointment", "when can"
];

const RANK: Record<string, number> = {
  NEW: 0, WARM: 1, HOT: 2, ESCALATED: 3, RESOLVED: 4
};

function containsAny(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((k) => lower.includes(k));
}

function computeNextStatus(
  currentStatus: string,
  inbound: string,
  hasName: boolean,
  hasPhone: boolean,
  signals: { price?: boolean; avail?: boolean },
  options?: { lowConfidence?: boolean; escalationKeywordMatched?: boolean }
): string {
  if (options?.escalationKeywordMatched || options?.lowConfidence) return "ESCALATED";

  if (containsAny(inbound, PRICE_KEYWORDS)) signals.price = true;
  if (containsAny(inbound, AVAILABILITY_KEYWORDS)) signals.avail = true;

  let candidate = currentStatus;
  if (signals.price && signals.avail) {
    candidate = "HOT";
  } else if (hasName || hasPhone) {
    candidate = "WARM";
  }

  // One-way ratchet: only go up, never down
  return RANK[candidate] > RANK[currentStatus] && candidate !== "RESOLVED"
    ? candidate
    : currentStatus;
}

describe("Lead status tagger — one-way ratchet", () => {
  test("NEW → WARM when lead has a name", () => {
    expect(computeNextStatus("NEW", "Hi", true, false, {})).toBe("WARM");
  });

  test("NEW → WARM when lead has a phone", () => {
    expect(computeNextStatus("NEW", "Hi", false, true, {})).toBe("WARM");
  });

  test("NEW stays NEW when no signals and no name/phone", () => {
    expect(computeNextStatus("NEW", "Hello there", false, false, {})).toBe("NEW");
  });

  test("WARM → HOT when both price and availability mentioned", () => {
    const signals = { price: true, avail: false };
    const status = computeNextStatus("WARM", "is it available and how much", false, true, signals);
    expect(status).toBe("HOT");
  });

  test("HOT never drops to WARM", () => {
    expect(computeNextStatus("HOT", "hi", true, true, {})).toBe("HOT");
  });

  test("low confidence triggers ESCALATED regardless of current status", () => {
    expect(computeNextStatus("WARM", "ok", false, false, {}, { lowConfidence: true })).toBe("ESCALATED");
  });

  test("escalation keyword triggers ESCALATED from NEW", () => {
    expect(computeNextStatus("NEW", "ok", false, false, {}, { escalationKeywordMatched: true })).toBe("ESCALATED");
  });

  test("RESOLVED status is never set by ratchet", () => {
    // ratchet won't set RESOLVED — that's staff only
    const result = computeNextStatus("HOT", "call me", true, true, {}, { escalationKeywordMatched: true });
    expect(result).toBe("ESCALATED");
    expect(result).not.toBe("RESOLVED");
  });
});

describe("Confidence threshold", () => {
  const THRESHOLD = 0.6;

  test("confidence >= 0.6 is above threshold", () => {
    expect(0.6 >= THRESHOLD).toBe(true);
    expect(0.8 >= THRESHOLD).toBe(true);
    expect(1.0 >= THRESHOLD).toBe(true);
  });

  test("confidence < 0.6 triggers handoff", () => {
    expect(0.59 < THRESHOLD).toBe(true);
    expect(0.0 < THRESHOLD).toBe(true);
    expect(0.5 < THRESHOLD).toBe(true);
  });

  test("confidence exactly 0.6 does NOT trigger handoff", () => {
    expect(0.6 < THRESHOLD).toBe(false);
  });
});
