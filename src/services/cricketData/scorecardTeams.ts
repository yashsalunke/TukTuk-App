import { teamNameMatches } from "./statistics";

export function cleanTeamName(value: string) {
  return value
    .replace(/^.*?cricheroes\.com\s+\d+\s+of\s+\d+\s+/i, "")
    .replace(/^\d{1,2}\/\d{1,2}\/\d{2,4},\s*\d{1,2}:\d{2}\s*(?:AM|PM)\s+/i, "")
    .trim();
}

export function getOpponentTeam(teams: string[], teamName: string) {
  return teams
    .map(cleanTeamName)
    .find((team) => team && !teamNameMatches(team, teamName));
}
