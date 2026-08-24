import type { Timestamp } from "firebase/firestore";
export type MatchStatus = "scheduled" | "completed" | "cancelled" | "abandoned";
export interface Match {
  id: string;
  source: "manual" | "cricheroes-pdf" | "cricheroes-api";
  externalId?: string;
  opponent: string;
  opponentLogoURL?: string;
  date: Timestamp;
  startTime?: string;
  reportingTime?: string;
  availabilityDeadline?: Timestamp;
  venue?: string;
  googleMapsUrl?: string;
  format?: string;
  overs?: number;
  homeAway?: "home" | "away" | "neutral";
  tournament?: string;
  notes?: string;
  cricHeroesUrl?: string;
  scorecardUrl?: string;
  scorecardStoragePath?: string;
  scorecardFilename?: string;
  status: MatchStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}
