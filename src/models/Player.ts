import type { Timestamp } from "firebase/firestore";
export type PlayerRole = "Batter" | "Bowler" | "All-Rounder" | "Wicketkeeper";
export interface Player {
  id: string;
  firstName: string;
  lastName?: string;
  displayName: string;
  nickname?: string;
  photoURL?: string;
  jerseyNumber?: number;
  battingStyle?: string;
  bowlingStyle?: string;
  playerRole: PlayerRole;
  active: boolean;
  cricHeroesPlayerId?: string;
  cricHeroesProfileUrl?: string;
  linkedUserId?: string;
  joinedAt?: Timestamp;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}
