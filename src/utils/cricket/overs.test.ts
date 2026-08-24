import { describe, expect, it } from "vitest";
import { ballsToOvers, oversToBalls } from "./overs";
describe("cricket overs", () => {
  it("does not treat overs as decimals", () => {
    expect(oversToBalls("4.2")).toBe(26);
    expect(ballsToOvers(22)).toBe("3.4");
  });
});
