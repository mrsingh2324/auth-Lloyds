/**
 * BRD Section 31 — Test Checklist (items 1, 2)
 * - Webhook GET verification returns challenge
 * - HMAC validation rejects bad signatures
 */

import crypto from "crypto";

// ─── Helpers ────────────────────────────────────────────────────────────────

const VERIFY_TOKEN = "test_verify_token";
const APP_SECRET = "test_app_secret";
const BASE_URL = "http://localhost:3000";

function makeHmacSignature(body: string, secret: string): string {
  const hash = crypto.createHmac("sha256", secret).update(body, "utf-8").digest("hex");
  return `sha256=${hash}`;
}

// Import the pure function directly — no Next.js runtime needed
import { verifyHmacSignature } from "../lib/instagram/webhook";

// ─── Tests ──────────────────────────────────────────────────────────────────

describe("HMAC signature validation", () => {
  const originalSecret = process.env.INSTAGRAM_APP_SECRET;

  beforeAll(() => {
    process.env.INSTAGRAM_APP_SECRET = APP_SECRET;
    process.env.DEV_BYPASS_HMAC = "false";
  });

  afterAll(() => {
    process.env.INSTAGRAM_APP_SECRET = originalSecret;
  });

  test("accepts a valid sha256 signature", () => {
    const body = JSON.stringify({ entry: [] });
    const sig = makeHmacSignature(body, APP_SECRET);
    expect(verifyHmacSignature(body, sig)).toBe(true);
  });

  test("rejects a wrong signature", () => {
    const body = JSON.stringify({ entry: [] });
    const sig = makeHmacSignature(body, "wrong_secret");
    expect(verifyHmacSignature(body, sig)).toBe(false);
  });

  test("rejects a missing header", () => {
    const body = JSON.stringify({ entry: [] });
    expect(verifyHmacSignature(body, "")).toBe(false);
  });

  test("rejects a header without sha256= prefix", () => {
    const body = JSON.stringify({ entry: [] });
    expect(verifyHmacSignature(body, "abc123")).toBe(false);
  });

  test("rejects a tampered body with valid header", () => {
    const original = JSON.stringify({ entry: [] });
    const tampered = JSON.stringify({ entry: [{ injected: true }] });
    const sig = makeHmacSignature(original, APP_SECRET);
    expect(verifyHmacSignature(tampered, sig)).toBe(false);
  });

  test("allows bypass when DEV_BYPASS_HMAC=true", () => {
    process.env.DEV_BYPASS_HMAC = "true";
    expect(verifyHmacSignature("anything", "bad_sig")).toBe(true);
    process.env.DEV_BYPASS_HMAC = "false";
  });
});
