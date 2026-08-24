export interface PlayerStats {
  name: string;
  innings: number;
  runs: number;
  balls: number;
  wickets: number;
  runsConceded: number;
  bowlingBalls: number;
}
type InningsStats = {
  battingTeam?: string;
  isTeamBatting?: boolean;
  batting?: { playerName: string; runs: number; balls: number }[];
  bowling?: {
    playerName: string;
    balls?: number;
    wickets: number;
    runsConceded: number;
  }[];
};

export function battingAverage(stats: PlayerStats) {
  return stats.innings ? Number((stats.runs / stats.innings).toFixed(2)) : 0;
}
export function strikeRate(stats: PlayerStats) {
  return stats.balls
    ? Number(((stats.runs / stats.balls) * 100).toFixed(2))
    : 0;
}
export function bowlingEconomy(stats: PlayerStats) {
  return stats.bowlingBalls
    ? Number(((stats.runsConceded / stats.bowlingBalls) * 6).toFixed(2))
    : 0;
}
export function teamNameMatches(value: string | undefined, teamName: string) {
  const normalize = (name: string) =>
    name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const team = normalize(teamName);
  const candidate = normalize(value ?? "");
  return Boolean(
    team && candidate && (candidate.includes(team) || team.includes(candidate)),
  );
}
export function aggregateStats(innings: InningsStats[], teamName?: string) {
  const byName = new Map<string, PlayerStats>();
  const get = (name: string) => {
    const current = byName.get(name) ?? {
      name,
      innings: 0,
      runs: 0,
      balls: 0,
      wickets: 0,
      runsConceded: 0,
      bowlingBalls: 0,
    };
    byName.set(name, current);
    return current;
  };
  innings.forEach((item) => {
    const isTeamBatting =
      item.isTeamBatting ??
      (!teamName || teamNameMatches(item.battingTeam, teamName));
    if (isTeamBatting)
      item.batting?.forEach((row) => {
        const current = get(row.playerName);
        current.innings += 1;
        current.runs += row.runs;
        current.balls += row.balls;
      });
    if (!isTeamBatting)
      item.bowling?.forEach((row) => {
        const current = get(row.playerName);
        current.wickets += row.wickets;
        current.runsConceded += row.runsConceded;
        current.bowlingBalls += row.balls ?? 0;
      });
  });
  return [...byName.values()];
}
