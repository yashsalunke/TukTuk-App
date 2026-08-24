import { describe, expect, it } from "vitest";
import { CricHeroesPdfProvider } from "./CricHeroesPdfParser";

describe("CricHeroesPdfProvider", () => {
  it("keeps multi-word names and removes captain and wicketkeeper suffixes", async () => {
    const innings = (team: string, batter: string, bowler: string) =>
      `${team} 100/4 (10.0 Ov) 1 ${batter} (RHB) not out 42 25 0 4 2 168.0 Extras: 5 No Bowler 1 ${bowler} 4.0 0 25 2 0 0 0 1 0 6.2`;
    const parsed = await new CricHeroesPdfProvider().importMatch({
      filename: "scorecard.pdf",
      pages: [
        {
          pageNumber: 1,
          text: "Match Tuk Tuk XI vs Riverside XI Ground Date 2026-08-24",
        },
        { pageNumber: 2, text: "" },
        {
          pageNumber: 3,
          text: innings(
            "Tuk Tuk XI",
            "Arjun Kumar Singh (C & WK)",
            "Mohammed Abdul Rahman (WK)",
          ),
        },
        {
          pageNumber: 4,
          text: innings(
            "Riverside XI",
            "John Michael David Robert Smith (c)",
            "Peter Paul James George (C & WK)",
          ),
        },
      ],
    });
    expect(parsed.scorecard?.innings[0].batting[0].playerName).toBe(
      "Arjun Kumar Singh",
    );
    expect(parsed.scorecard?.innings[0].bowling[0].playerName).toBe(
      "Mohammed Abdul Rahman",
    );
    expect(parsed.scorecard?.innings[1].batting[0].playerName).toBe(
      "John Michael David Robert Smith",
    );
    expect(parsed.scorecard?.innings[1].bowling[0].playerName).toBe(
      "Peter Paul James George",
    );
  });

  it("parses wicketkeeper catches, stumpings, and players listed to bat", async () => {
    const page =
      "Tuk Tuk XI 142/7 (15.0 Ov) No Batsman Status R B M 4s 6s SR 1 Yash Salunke (RHB) c †Omkar Thorat b SURAJ MISHRA 17 12 13 3 0 141.67 2 akshay chandel (RHB) st †Omkar Thorat b Rajesh Jena 5 9 12 0 0 55.56 Extras: 6 To Bat: Karthik Sharma (c), Rahul Kumar Fall of Wickets No Bowler 1 SURAJ MISHRA 2.0 0 19 3 8 1 2 2 0 9.50";
    const parsed = await new CricHeroesPdfProvider().importMatch({
      filename: "scorecard.pdf",
      pages: [
        { pageNumber: 1, text: "Match Tuk Tuk XI vs Riverside XI Ground" },
        { pageNumber: 2, text: "" },
        { pageNumber: 3, text: page },
        { pageNumber: 4, text: page.replace("Tuk Tuk XI", "Riverside XI") },
      ],
    });
    expect(
      parsed.scorecard?.innings[0].batting.map((row) => row.playerName),
    ).toEqual([
      "Yash Salunke",
      "akshay chandel",
      "Karthik Sharma",
      "Rahul Kumar",
    ]);
  });

  it("does not treat a blank To Bat field as a fall-of-wickets player list", async () => {
    const page =
      "Riverside XI 116/10 (15.5 Ov) 1 Ankit Panchal (RHB) b Yash Salunke 10 8 6 1 0 125.00 Extras: 15 To Bat: Fall of Wickets 1-1 (Kranti Kumar, 0.5 ov), 20-2 (Piyush, 3 ov), 116-10 (Ankit Panchal, 15.5 ov) No Bowler 1 Yash Salunke 2.0 0 13 1 8 1 1 0 0 6.50";
    const parsed = await new CricHeroesPdfProvider().importMatch({
      filename: "scorecard.pdf",
      pages: [
        { pageNumber: 1, text: "Match Tuk Tuk XI vs Riverside XI Ground" },
        { pageNumber: 2, text: "" },
        { pageNumber: 3, text: page },
        { pageNumber: 4, text: page },
      ],
    });
    expect(parsed.scorecard?.innings[0].batting).toHaveLength(1);
  });

  it("keeps run-out rows and reaches a complete eleven when one player is listed to bat", async () => {
    const row = (number: number, name: string, status: string) =>
      `${number} ${name} (RHB) ${status} ${number} 1 1 0 0 100.00`;
    const first = `Tuk Tuk XI 126/9 (16.0 Ov) ${[row(1, "Yash Salunke", "c&b Abhay Chinchole"), row(2, "Mohit Tiwari", "b Ankit Kakde"), row(3, "Vishal Bogati", "c Kranti kumar b Aditya Singh"), row(4, "PRABHASH", "c Kranti kumar b Sudip Kolekar"), row(5, "Kedar", "c Piyush b Roshan Kakde"), row(6, "KD", "not out"), row(7, "Banti Sutar", "c †Piyush b Roshan Kakde"), row(8, "Swapnil Dhemare", "run out † Piyush"), row(9, "Rohit Lakhavde", "run out Ankit Panchal"), row(10, "Karthik", "run out Ankit Panchal")].join(" ")} Extras: 19 To Bat: Ravi Laygude Fall of Wickets No Bowler`;
    const second = `Asura Hunters 116/10 (15.5 Ov) ${Array.from({ length: 10 }, (_, index) => row(index + 1, `Player ${String.fromCharCode(65 + index)}`, index === 8 ? "run out KD" : "b Yash Salunke")).join(" ")} 11 Sudip Kolekar (RHB) not out 3 4 3 0 0 75.00 Extras: 15 To Bat: Fall of Wickets No Bowler`;
    const parsed = await new CricHeroesPdfProvider().importMatch({
      filename: "scorecard.pdf",
      pages: [
        { pageNumber: 1, text: "Match Tuk Tuk XI vs Asura Hunters Ground" },
        { pageNumber: 2, text: "" },
        { pageNumber: 3, text: first },
        { pageNumber: 4, text: second },
      ],
    });
    expect(
      parsed.scorecard?.innings.map((innings) => innings.batting.length),
    ).toEqual([11, 11]);
  });

  it("keeps parenthesized player aliases and hit-wicket rows", async () => {
    const page =
      "Out of Office XI 132/7 (16.0 Ov) 1 Akash Jadhav (Akya) (wk) (RHB) c Karthik b Swapnil Dhemare 41 34 33 3 2 120.59 2 Sagar N (RHB) hit wkt b Mayank Saxena 12 13 19 1 0 92.31 Extras: 13 To Bat: Rahul Pawar , Manoj , Sharad Kawade Fall of Wickets No Bowler 1 Mayank Saxena 2.0 0 13 1 8 1 1 0 0 6.50";
    const parsed = await new CricHeroesPdfProvider().importMatch({
      filename: "scorecard.pdf",
      pages: [
        { pageNumber: 1, text: "Match Tuk Tuk XI vs Out of Office XI Ground" },
        { pageNumber: 2, text: "" },
        { pageNumber: 3, text: page },
        { pageNumber: 4, text: page },
      ],
    });
    expect(
      parsed.scorecard?.innings[0].batting.map((row) => row.playerName),
    ).toEqual([
      "Akash Jadhav (Akya)",
      "Sagar N",
      "Rahul Pawar",
      "Manoj",
      "Sharad Kawade",
    ]);
  });

  it("parses attached aliases and substitute catches", async () => {
    const page =
      "Tuk Tuk XI 98/9 (15.4 Ov) 1 Pawan Verma (RHB) c †Sagar Somvanshi b Abhijit B(AB) 0 2 1 0 0 0.00 2 Ashu (RHB) c (sub) Sachin Nagdev b Abhijit B(AB) 0 1 4 0 0 0.00 3 KD (c) (RHB) c Abhijit B(AB) b Dinesh 5 9 12 0 0 55.56 Extras: 11 To Bat: Fall of Wickets No Bowler 1 Abhijit B(AB) 2.0 0 13 1 8 1 1 0 0 6.50";
    const parsed = await new CricHeroesPdfProvider().importMatch({
      filename: "scorecard.pdf",
      pages: [
        { pageNumber: 1, text: "Match Tuk Tuk XI vs Raigad Yoddhas Ground" },
        { pageNumber: 2, text: "" },
        { pageNumber: 3, text: page },
        { pageNumber: 4, text: page },
      ],
    });
    expect(parsed.scorecard?.innings[0].batting).toHaveLength(3);
  });

  it("uses innings headers instead of a scorecard footer for team names", async () => {
    const innings = (team: string) =>
      `${team} 100/4 (10.0 Ov) Extras: 5 No Bowler`;
    const parsed = await new CricHeroesPdfProvider().importMatch({
      filename: "scorecard.pdf",
      pages: [
        {
          pageNumber: 1,
          text: "Match Tuk Tuk 11 vs 8/24/26, 6:59 AM cricheroes.com 4 of 4 Second Fiddle Ground",
        },
        { pageNumber: 2, text: "" },
        { pageNumber: 3, text: innings("Tuk Tuk 11") },
        { pageNumber: 4, text: innings("Second Fiddle") },
      ],
    });
    expect(parsed.scorecard?.teamA).toBe("Tuk Tuk 11");
    expect(parsed.scorecard?.teamB).toBe("Second Fiddle");
  });
});
