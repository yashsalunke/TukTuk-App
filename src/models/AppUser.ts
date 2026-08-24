import type { Timestamp } from "firebase/firestore";

export type UserRole = "admin" | "player" | "captain" | "manager";
export interface AppUser {
  id: string;
  displayName: string;
  email: string;
  photoURL?: string;
  role: UserRole;
  playerId?: string;
  active: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
