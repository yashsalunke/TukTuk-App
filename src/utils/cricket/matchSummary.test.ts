import { describe, expect, it } from "vitest";
import { getMatchSummary } from "./matchSummary";

describe("getMatchSummary", () => {
  it("separates a CricHeroes toss and result summary", () => {
    const summary = getMatchSummary(
      "Toss Second Fiddle opt to field Total TUK TUK 11 142/7 (15.0 Ov) Second Fiddle 130/9 (15.0 Ov) Result TUK TUK 11 won by 12 runs",
    );
    expect(summary.toss).toBe("Second Fiddle opt to field");
    expect(summary.result).toBe("TUK TUK 11 won by 12 runs");
  });
});
