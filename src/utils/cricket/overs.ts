export function oversToBalls(overs: string): number {
  const [whole, balls = "0"] = overs.trim().split(".");
  const ballCount = Number(balls);
  if (!/^\d+(\.\d+)?$/.test(overs) || ballCount > 5)
    throw new Error(`Invalid cricket overs: ${overs}`);
  return Number(whole) * 6 + ballCount;
}
export function ballsToOvers(balls: number): string {
  if (!Number.isInteger(balls) || balls < 0)
    throw new Error("Balls must be a non-negative integer.");
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}
