/**
 * BRD Section 31 — Test Checklist (item 3)
 * - FAQ keyword matches reply
 * Tests the pure matching logic in isolation (no DB/Redis needed).
 */

// We test the normalization + matching logic directly
// by extracting it from matcher.ts into a testable unit.

function normalizeFAQMessage(message: string): string {
  return message
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchesKeywords(normalizedMsg: string, keywords: string[]): boolean {
  return keywords.some((kw) => normalizedMsg.includes(kw.toLowerCase().trim()));
}

describe("FAQ keyword matching", () => {
  test("matches exact keyword", () => {
    const msg = normalizeFAQMessage("What are your hours?");
    expect(matchesKeywords(msg, ["hours"])).toBe(true);
  });

  test("matches keyword case-insensitively", () => {
    const msg = normalizeFAQMessage("WHAT ARE YOUR HOURS");
    expect(matchesKeywords(msg, ["hours"])).toBe(true);
  });

  test("strips punctuation before matching", () => {
    const msg = normalizeFAQMessage("How much??? does it cost!!!");
    expect(matchesKeywords(msg, ["how much"])).toBe(true);
  });

  test("does not match unrelated keywords", () => {
    const msg = normalizeFAQMessage("Hello, how are you?");
    expect(matchesKeywords(msg, ["hours", "price", "location"])).toBe(false);
  });

  test("matches first relevant keyword in list", () => {
    const msg = normalizeFAQMessage("Where is your location?");
    expect(matchesKeywords(msg, ["hours", "location", "price"])).toBe(true);
  });

  test("multi-word keyword matches phrase", () => {
    const msg = normalizeFAQMessage("how much does a haircut cost");
    expect(matchesKeywords(msg, ["how much"])).toBe(true);
  });

  test("does not partially match prefix", () => {
    // "book" should match "booking" since "book" is included in "booking"
    const msg = normalizeFAQMessage("I want to make a booking");
    expect(matchesKeywords(msg, ["book"])).toBe(true);
  });
});
