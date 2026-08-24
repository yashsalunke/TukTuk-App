export function getMatchSummary(notes?: string) {
  const text = notes?.replace(/\s+/g, " ").trim();
  if (!text) return {};
  const toss = text.match(
    /(?:^|\s)Toss\s+(.+?)(?=\s+Total\s|\s+Result\s|$)/i,
  )?.[1];
  const result = text.match(/(?:^|\s)Result\s+(.+)$/i)?.[1];
  return { toss, result: result ?? text };
}
