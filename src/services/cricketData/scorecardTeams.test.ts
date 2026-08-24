import { describe, expect, it } from "vitest";
import { cleanTeamName, getOpponentTeam } from "./scorecardTeams";

describe("getOpponentTeam", () => {
  it("returns the non-Tuk Tuk team regardless of scorecard order", () => {
    expect(getOpponentTeam(["Tuk Tuk 11", "Warriors XI"], "Tuk Tuk 11")).toBe(
      "Warriors XI",
    );
    expect(getOpponentTeam(["Warriors XI", "Tuk Tuk 11"], "Tuk Tuk 11")).toBe(
      "Warriors XI",
    );
  });

  it("removes CricHeroes PDF footer text before selecting an opponent", () => {
    const footerTeam = "8/24/26, 6:59 AM cricheroes.com 4 of 4 Second Fiddle";
    expect(cleanTeamName(footerTeam)).toBe("Second Fiddle");
    expect(getOpponentTeam(["Tuk Tuk 11", footerTeam], "Tuk Tuk 11")).toBe(
      "Second Fiddle",
    );
  });
});
