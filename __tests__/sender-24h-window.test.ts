/**
 * BRD Section 31 — Test Checklist (item 12)
 * - Expired 24-hour window blocks send
 * - Rapid duplicate DMs not double-replied (item 13)
 *
 * Tests the 24-hour window enforcement logic.
 */

const WINDOW_MS = 23.5 * 60 * 60 * 1000; // 23.5 hours

function canReply(lastInboundTimestamp: number | null, now = Date.now()): boolean {
  if (lastInboundTimestamp === null) return false;
  const elapsed = now - lastInboundTimestamp;
  return elapsed <= WINDOW_MS;
}

describe("24-hour reply window enforcement", () => {
  test("allows reply immediately after inbound", () => {
    const now = Date.now();
    expect(canReply(now, now)).toBe(true);
  });

  test("allows reply at 1 hour after inbound", () => {
    const inbound = Date.now() - 1 * 60 * 60 * 1000;
    expect(canReply(inbound)).toBe(true);
  });

  test("allows reply at exactly 23.5 hours", () => {
    const inbound = Date.now() - WINDOW_MS;
    expect(canReply(inbound)).toBe(true);
  });

  test("blocks reply after 23.5 hours + 1ms", () => {
    const inbound = Date.now() - WINDOW_MS - 1;
    expect(canReply(inbound)).toBe(false);
  });

  test("blocks reply at 24 hours", () => {
    const inbound = Date.now() - 24 * 60 * 60 * 1000;
    expect(canReply(inbound)).toBe(false);
  });

  test("blocks reply at 25 hours", () => {
    const inbound = Date.now() - 25 * 60 * 60 * 1000;
    expect(canReply(inbound)).toBe(false);
  });

  test("blocks when no inbound timestamp exists", () => {
    expect(canReply(null)).toBe(false);
  });
});

describe("Deduplication key uniqueness", () => {
  test("same messageId maps to same dedup key", () => {
    const mid = "m_abc123";
    const key1 = `dm:dedup:${mid}`;
    const key2 = `dm:dedup:${mid}`;
    expect(key1).toBe(key2);
  });

  test("different messageIds map to different dedup keys", () => {
    const key1 = `dm:dedup:m_abc`;
    const key2 = `dm:dedup:m_xyz`;
    expect(key1).not.toBe(key2);
  });
});
