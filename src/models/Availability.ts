import type { Timestamp } from "firebase/firestore";
export type AvailabilityStatus = "available" | "unavailable" | "maybe";
export interface MatchAvailability {
  id: string;
  matchId: string;
  playerId: string;
  status: AvailabilityStatus;
  comment?: string;
  respondedAt: Timestamp;
  updatedAt: Timestamp;
}
export type SquadStatus = "selected" | "reserve";
export interface SquadSelection {
  id: string;
  matchId: string;
  playerId: string;
  status: SquadStatus;
  updatedAt: Timestamp;
}
