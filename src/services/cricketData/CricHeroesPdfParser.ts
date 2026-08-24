import type { ExtractedPdf } from "../pdf/PdfTextExtractor";
import { oversToBalls } from "../../utils/cricket/overs";

export interface ParseWarning {
  field?: string;
  message: string;
  severity: "info" | "warning" | "error";
}
export interface BattingPerformance {
  playerName: string;
  dismissal?: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  notOut: boolean;
}
export interface BowlingPerformance {
  playerName: string;
  balls: number;
  maidens: number;
  runsConceded: number;
  wickets: number;
  wides?: number;
  noBalls?: number;
}
export interface ParsedInnings {
  battingTeam: string;
  runs: number;
  wickets: number;
  balls: number;
  batting: BattingPerformance[];
  bowling: BowlingPerformance[];
}
export interface ParsedScorecard {
  teamA: string;
  teamB: string;
  date?: string;
  result?: string;
  toss?: string;
  innings: ParsedInnings[];
  warnings: ParseWarning[];
}
export interface ImportPreview {
  filename: string;
  extractedPages: number;
  warnings: ParseWarning[];
  status: "unparsed" | "parsed";
  scorecard?: ParsedScorecard;
}
export interface CricketDataProvider {
  importMatch(pdf: ExtractedPdf): Promise<ImportPreview>;
}

const nameToken = "[A-Za-zÀ-ÿ.'’†-]+";
const playerName = `${nameToken}(?:\\s+${nameToken})*`;
const roleLabel = "(?:c|wk|c\\s*&\\s*wk|wk\\s*&\\s*c|rh[bf]|lh[bf])";
const displayName = `${playerName}(?:\\s*\\((?!${roleLabel}\\))[^)]*\\))*`;
const playerMarkers = `(?:\\s+\\(${roleLabel}\\))*`;
const fielder = `(?:\\(sub\\)\\s+)?${displayName}`;
const dismissals = `(c&b\\s+${displayName}|c\\s+${fielder}\\s+b\\s+${displayName}|st\\s+${fielder}\\s+b\\s+${displayName}|lbw\\s+b\\s+${displayName}|b\\s+${displayName}|run out(?:\\s+\\(?${displayName}\\)?)?|hit wkt\\s+b\\s+${displayName}|hit wicket(?:\\s+b\\s+${displayName})?|retired hurt|absent hurt|not out)`;

export function normalizeWhitespace(value: string) {
  return value.replace(/\s+/g, " ").trim();
}
export function normalizePlayerName(value: string) {
  return normalizeWhitespace(value).replace(
    /\s+\((?:c|wk|c\s*&\s*wk|wk\s*&\s*c)\)$/i,
    "",
  );
}

function parseBatting(text: string): BattingPerformance[] {
  const section = text.split("Extras:")[0] ?? "";
  const expression = new RegExp(
    `\\d+\\s+(${displayName})${playerMarkers}\\s+${dismissals}\\s+(\\d+)\\s+(\\d+)\\s+\\d+\\s+(\\d+)\\s+(\\d+)\\s+\\d+\\.\\d+`,
    "gi",
  );
  return [...section.matchAll(expression)].map((row) => ({
    playerName: normalizePlayerName(row[1]),
    dismissal: normalizeWhitespace(row[2]),
    runs: Number(row[3]),
    balls: Number(row[4]),
    fours: Number(row[5]),
    sixes: Number(row[6]),
    notOut: row[2].toLowerCase() === "not out",
  }));
}

function parseToBat(
  text: string,
  parsed: BattingPerformance[],
): BattingPerformance[] {
  const match = text.match(
    /To Bat:\s*(?!Fall of Wickets|No Bowler)(.+?)(?:Fall of Wickets|No Bowler)/i,
  );
  if (!match) return parsed;
  const existing = new Set(parsed.map((item) => item.playerName.toLowerCase()));
  const additional = match[1]
    .split(",")
    .map(normalizePlayerName)
    .filter((name) => name && !existing.has(name.toLowerCase()))
    .map((playerName) => ({
      playerName,
      dismissal: "did not bat",
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
      notOut: true,
    }));
  return [...parsed, ...additional];
}

function parseBowling(text: string): BowlingPerformance[] {
  const section = text.split("No Bowler")[1] ?? "";
  const expression = new RegExp(
    `\\d+\\s+(${displayName})${playerMarkers}\\s+(\\d+(?:\\.\\d+)?)\\s+(\\d+)\\s+(\\d+)\\s+(\\d+)\\s+\\d+\\s+\\d+\\s+\\d+\\s+(\\d+)\\s+(\\d+)\\s+\\d+\\.\\d+`,
    "gi",
  );
  return [...section.matchAll(expression)].map((row) => ({
    playerName: normalizePlayerName(row[1]),
    balls: oversToBalls(row[2]),
    maidens: Number(row[3]),
    runsConceded: Number(row[4]),
    wickets: Number(row[5]),
    wides: Number(row[6]),
    noBalls: Number(row[7]),
  }));
}

function parseInnings(text: string): ParsedInnings | null {
  const header = text.match(/(.+?) (\d+)\/(\d+) \((\d+\.\d+) Ov\)/);
  if (!header) return null;
  return {
    battingTeam: normalizeWhitespace(header[1]),
    runs: Number(header[2]),
    wickets: Number(header[3]),
    balls: oversToBalls(header[4]),
    batting: parseToBat(text, parseBatting(text)),
    bowling: parseBowling(text),
  };
}

export class CricHeroesPdfProvider implements CricketDataProvider {
  async importMatch(pdf: ExtractedPdf): Promise<ImportPreview> {
    const first = normalizeWhitespace(pdf.pages[0]?.text ?? "");
    const match = first.match(/Match (.+?) vs (.+?) Ground/);
    const innings = pdf.pages
      .slice(2)
      .map((page) => parseInnings(normalizeWhitespace(page.text)))
      .filter((item): item is ParsedInnings => Boolean(item));
    const teams = [...new Set(innings.map((item) => item.battingTeam))];
    const warnings: ParseWarning[] = [];
    if (!match)
      warnings.push({
        severity: "error",
        field: "teams",
        message: "Team names could not be confidently parsed.",
      });
    if (innings.length !== 2)
      warnings.push({
        severity: "warning",
        field: "innings",
        message: `Expected 2 innings, found ${innings.length}.`,
      });
    return {
      filename: pdf.filename,
      extractedPages: pdf.pages.length,
      status: "parsed",
      warnings,
      scorecard: {
        teamA: teams[0] ?? match?.[1] ?? "Unknown team",
        teamB: teams[1] ?? match?.[2] ?? "Unknown team",
        date: first.match(/Date (\d{4}-\d{2}-\d{2})/)?.[1],
        result: first.match(/Result (.+?) Best Performances/)?.[1],
        toss: first.match(/Toss (.+?) Total/)?.[1],
        innings,
        warnings,
      },
    };
  }
}
