import { describe, expect, test } from "vitest";
import { createMonthStart, createNextMonthStart } from "./utils";

describe("createMonthStart", () => {
  test("is the 1st of the month at 00:00 UTC", () => {
    expect(createMonthStart(new Date("2026-12-10T15:00:00Z"))).toEqual(
      new Date("2026-12-01T00:00:00Z"),
    );
  });

  test("uses the UTC month when local time is still in the previous one", () => {
    // 00:30 UTC on 1 January is 31 December in New York
    expect(createMonthStart(new Date("2027-01-01T00:30:00Z"))).toEqual(
      new Date("2027-01-01T00:00:00Z"),
    );
  });

  test("keeps the last millisecond of a month in that month", () => {
    expect(createMonthStart(new Date("2026-11-30T23:59:59.999Z"))).toEqual(
      new Date("2026-11-01T00:00:00Z"),
    );
  });
});

describe("createNextMonthStart", () => {
  test("rolls December over into January of the next year", () => {
    expect(createNextMonthStart(new Date("2026-12-31T23:59:59Z"))).toEqual(
      new Date("2027-01-01T00:00:00Z"),
    );
  });

  test("uses the UTC month when local time is still in the previous one", () => {
    expect(createNextMonthStart(new Date("2027-01-01T00:30:00Z"))).toEqual(
      new Date("2027-02-01T00:00:00Z"),
    );
  });
});
