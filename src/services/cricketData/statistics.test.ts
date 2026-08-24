import { describe, expect, it } from "vitest";
import { ballsToOvers } from "../../utils/cricket/overs";
import {
  aggregateStats,
  bowlingEconomy,
  strikeRate,
  teamNameMatches,
} from "./statistics";

describe("statistics", () => {
  it("calculates rates from balls", () => {
    expect(
      strikeRate({
        name: "A",
        innings: 1,
        runs: 25,
        balls: 20,
        wickets: 0,
        runsConceded: 0,
        bowlingBalls: 0,
      }),
    ).toBe(125);
    expect(
      bowlingEconomy({
        name: "B",
        innings: 0,
        runs: 0,
        balls: 0,
        wickets: 2,
        runsConceded: 18,
        bowlingBalls: 12,
      }),
    ).toBe(9);
    expect(ballsToOvers(26)).toBe("4.2");
  });
  it("keeps only configured-team batters and bowlers who bowled to that team", () => {
    const stats = aggregateStats(
      [
        {
          battingTeam: "TUK TUK 11",
          batting: [{ playerName: "Yash", runs: 30, balls: 20 }],
          bowling: [
            { playerName: "Opponent", balls: 24, wickets: 1, runsConceded: 30 },
          ],
        },
        {
          battingTeam: "Riverside XI",
          batting: [{ playerName: "Opponent", runs: 40, balls: 30 }],
          bowling: [
            { playerName: "Yash", balls: 18, wickets: 2, runsConceded: 20 },
          ],
        },
      ],
      "Tuk Tuk",
    );
    expect(teamNameMatches("TUK TUK 11", "Tuk Tuk")).toBe(true);
    expect(stats).toEqual([
      {
        name: "Yash",
        innings: 1,
        runs: 30,
        balls: 20,
        wickets: 2,
        runsConceded: 20,
        bowlingBalls: 18,
      },
    ]);
  });
});
