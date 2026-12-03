import { describe, expect, it } from "vitest";
import { csvRow } from "./csv";

describe("csvRow", () => {
  it("quotes delimiters, doubles quotes, and guards spreadsheet formulas", () => {
    expect(csvRow(["A, B", 'said "hello"', "=1+1", "line 1\nline 2"])).toBe(
      '"A, B","said ""hello""",\'=1+1,"line 1\nline 2"',
    );
  });
});
