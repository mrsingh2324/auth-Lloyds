/**
 * BRD Production Checklist — AccessToken encryption
 * Tests encrypt/decrypt roundtrip and detection helpers.
 */

import { encryptToken, decryptToken, isEncrypted } from "../lib/utils/crypto";

describe("Access token encryption (AES-256-GCM)", () => {
  beforeAll(() => {
    process.env.NEXTAUTH_SECRET = "test_secret_at_least_32_chars_long_for_testing";
  });

  test("encrypted value is not equal to plaintext", () => {
    const plain = "EAABsbCS4iSEBO...";
    const enc = encryptToken(plain);
    expect(enc).not.toBe(plain);
  });

  test("decrypts back to original plaintext", () => {
    const plain = "EAABsbCS4iSEBO_test_access_token_value";
    const enc = encryptToken(plain);
    expect(decryptToken(enc)).toBe(plain);
  });

  test("two encryptions of the same value produce different ciphertexts (random IV)", () => {
    const plain = "same_token";
    const enc1 = encryptToken(plain);
    const enc2 = encryptToken(plain);
    expect(enc1).not.toBe(enc2);
    // But both decrypt to the same value
    expect(decryptToken(enc1)).toBe(plain);
    expect(decryptToken(enc2)).toBe(plain);
  });

  test("isEncrypted returns true for encrypted value", () => {
    const enc = encryptToken("some_token");
    expect(isEncrypted(enc)).toBe(true);
  });

  test("isEncrypted returns false for a plaintext token", () => {
    expect(isEncrypted("EAABsbCS4iSEBOplaintoken")).toBe(false);
  });

  test("isEncrypted returns false for empty string", () => {
    expect(isEncrypted("")).toBe(false);
  });

  test("throws on malformed encrypted string", () => {
    expect(() => decryptToken("notavalidformat")).toThrow();
  });

  test("encrypted value has iv:tag:ciphertext format (3 colon-separated parts)", () => {
    const enc = encryptToken("test");
    const parts = enc.split(":");
    expect(parts).toHaveLength(3);
    parts.forEach((p) => expect(p.length).toBeGreaterThan(0));
  });
});
