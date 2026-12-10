import { describe, expect, it } from "bun:test";
import { parisDateTime } from "../../src/lib/utils";

describe("parisDateTime", () => {
  it("uses +01:00 in winter", () => {
    expect(parisDateTime("2026-11-29")).toBe("2026-11-29T10:00:00+01:00");
  });
  it("uses +02:00 in summer", () => {
    expect(parisDateTime("2026-07-13")).toBe("2026-07-13T10:00:00+02:00");
  });
  it("gets the offset right on the DST switch days", () => {
    expect(parisDateTime("2026-03-29")).toBe("2026-03-29T10:00:00+02:00");
    expect(parisDateTime("2026-10-25")).toBe("2026-10-25T10:00:00+01:00");
  });
  it("leaves a value that already has a time unchanged", () => {
    expect(parisDateTime("2025-01-15T10:00:00+01:00")).toBe("2025-01-15T10:00:00+01:00");
  });
});
