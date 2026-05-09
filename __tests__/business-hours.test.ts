/**
 * BRD Section 31 — Test Checklist (item 11)
 * - Out-of-hours message triggers correctly
 */

import type { BusinessHours } from "../types";

function isWithinBusinessHours(hours: BusinessHours | null, nowOverride?: Date): boolean {
  if (!hours) return true;
  const now = nowOverride ?? new Date();
  const days = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
  const today = days[now.getDay()];
  const range = hours[today];
  if (!range || range === "closed") return false;

  const [open, close] = range.split("-").map((s: string) => s.trim());
  const [oh, om = "0"] = open.split(":");
  const [ch, cm = "0"] = close.split(":");
  const minutes = now.getHours() * 60 + now.getMinutes();
  return minutes >= +oh * 60 + +om && minutes < +ch * 60 + +cm;
}

const WEEKDAY_HOURS: BusinessHours = {
  mon: "9-18", tue: "9-18", wed: "9-18",
  thu: "9-18", fri: "9-18", sat: "10-16", sun: "closed"
};

function makeDate(day: number, hour: number, minute = 0): Date {
  const d = new Date(2024, 0, 1); // A known Monday
  // 2024-01-01 is Monday (day=1), shift day accordingly
  d.setDate(d.getDate() + ((day - 1 + 7) % 7));
  d.setHours(hour, minute, 0, 0);
  return d;
}

describe("Business hours check", () => {
  test("returns true when hours is null (always open)", () => {
    expect(isWithinBusinessHours(null)).toBe(true);
  });

  test("Monday 9:00 is open", () => {
    const mon9am = makeDate(1, 9, 0);
    expect(isWithinBusinessHours(WEEKDAY_HOURS, mon9am)).toBe(true);
  });

  test("Monday 8:59 is closed", () => {
    const mon8am = makeDate(1, 8, 59);
    expect(isWithinBusinessHours(WEEKDAY_HOURS, mon8am)).toBe(false);
  });

  test("Monday 18:00 is closed (end is exclusive)", () => {
    const mon6pm = makeDate(1, 18, 0);
    expect(isWithinBusinessHours(WEEKDAY_HOURS, mon6pm)).toBe(false);
  });

  test("Monday 17:59 is open", () => {
    const mon559pm = makeDate(1, 17, 59);
    expect(isWithinBusinessHours(WEEKDAY_HOURS, mon559pm)).toBe(true);
  });

  test("Sunday is always closed", () => {
    const sun12pm = makeDate(0, 12, 0);
    expect(isWithinBusinessHours(WEEKDAY_HOURS, sun12pm)).toBe(false);
  });

  test("Saturday 10:00 is open", () => {
    const sat10am = makeDate(6, 10, 0);
    expect(isWithinBusinessHours(WEEKDAY_HOURS, sat10am)).toBe(true);
  });

  test("Saturday 16:01 is closed", () => {
    const sat4pm = makeDate(6, 16, 1);
    expect(isWithinBusinessHours(WEEKDAY_HOURS, sat4pm)).toBe(false);
  });
});
