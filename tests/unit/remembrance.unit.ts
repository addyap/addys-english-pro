import { describe, expect, test } from "bun:test";
import { remembranceSunday, remembranceWindow } from "../../src/lib/remembrance";

describe("remembranceSunday", () => {
  test("is the second Sunday of November", () => {
    expect(remembranceSunday(2025)).toBe(9);
    expect(remembranceSunday(2026)).toBe(8);
    expect(remembranceSunday(2027)).toBe(14);
    expect(remembranceSunday(2029)).toBe(11);
  });
});

describe("remembranceWindow", () => {
  test("2026: Sunday 8th to Armistice Day 11th", () => {
    expect(remembranceWindow(new Date(2026, 10, 7, 23, 59))).toBeNull();
    expect(remembranceWindow(new Date(2026, 10, 8, 0, 0))).toEqual({ first: 8, last: 11, sundayFirst: true });
    expect(remembranceWindow(new Date(2026, 10, 11, 23, 0))).not.toBeNull();
    expect(remembranceWindow(new Date(2026, 10, 12, 0, 0))).toBeNull();
  });

  test("2027: Armistice Day 11th to Sunday 14th", () => {
    expect(remembranceWindow(new Date(2027, 10, 10, 12))).toBeNull();
    expect(remembranceWindow(new Date(2027, 10, 11, 9))).toEqual({ first: 11, last: 14, sundayFirst: false });
    expect(remembranceWindow(new Date(2027, 10, 14, 20))).not.toBeNull();
    expect(remembranceWindow(new Date(2027, 10, 15, 0, 0))).toBeNull();
  });

  test("2029: both on the 11th", () => {
    expect(remembranceWindow(new Date(2029, 10, 11, 9))).toEqual({ first: 11, last: 11, sundayFirst: true });
    expect(remembranceWindow(new Date(2029, 10, 12, 0, 0))).toBeNull();
  });

  test("nothing in December", () => {
    expect(remembranceWindow(new Date(2026, 11, 21))).toBeNull();
  });
});
