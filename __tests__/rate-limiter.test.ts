/**
 * BRD Production Checklist — Rate limiting on webhook endpoint
 * Tests token bucket and fixed-window logic without Redis (mocked).
 */

// Mock the Redis client so tests run without a real Redis instance
jest.mock("../lib/redis/client", () => {
  const store: Record<string, string> = {};
  return {
    redis: {
      get: jest.fn(async (key: string) => store[key] ?? null),
      set: jest.fn(async (key: string, value: string) => {
        store[key] = value;
        return "OK";
      }),
      setex: jest.fn(async (key: string, _ttl: number, value: string) => {
        store[key] = value;
        return "OK";
      }),
      incr: jest.fn(async (key: string) => {
        const current = parseInt(store[key] ?? "0", 10);
        store[key] = String(current + 1);
        return current + 1;
      }),
      expire: jest.fn(async () => 1)
    }
  };
});

import { fixedWindow } from "../lib/utils/rate-limiter";

describe("Fixed-window rate limiter", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("allows request when under limit", async () => {
    const { redis } = require("../lib/redis/client");
    redis.incr.mockResolvedValueOnce(1);
    const allowed = await fixedWindow("test:key", 60, 60);
    expect(allowed).toBe(true);
  });

  test("allows request at exact limit", async () => {
    const { redis } = require("../lib/redis/client");
    redis.incr.mockResolvedValueOnce(60);
    const allowed = await fixedWindow("test:key", 60, 60);
    expect(allowed).toBe(true);
  });

  test("blocks request over limit", async () => {
    const { redis } = require("../lib/redis/client");
    redis.incr.mockResolvedValueOnce(61);
    const allowed = await fixedWindow("test:key", 60, 60);
    expect(allowed).toBe(false);
  });

  test("blocks at 2× the limit", async () => {
    const { redis } = require("../lib/redis/client");
    redis.incr.mockResolvedValueOnce(120);
    const allowed = await fixedWindow("test:key", 60, 60);
    expect(allowed).toBe(false);
  });
});
