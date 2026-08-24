import {
  collection,
  doc,
  getFirestore,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from "firebase/firestore";
import { getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";
import type { ParsedScorecard } from "../../services/cricketData/CricHeroesPdfParser";
import { teamNameMatches } from "../cricketData/statistics";
import { getOpponentTeam } from "../cricketData/scorecardTeams";
import { firebaseApp } from "./firebase";
import { getPlayers, getTeamSettings } from "./team";

const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
const storage = firebaseApp ? getStorage(firebaseApp) : undefined;
const safeFilename = (filename: string) =>
  filename.replace(/[^A-Za-z0-9._-]/g, "-");

export async function importConfirmedScorecard(
  scorecard: ParsedScorecard,
  file: File,
) {
  if (!db || !storage) throw new Error("Firebase Storage is not configured.");
  const match = doc(collection(db, "matches"));
  const storagePath = `scorecards/${match.id}/${safeFilename(file.name)}`;
  const storageReference = ref(storage, storagePath);
  await uploadBytes(storageReference, file, { contentType: "application/pdf" });
  const scorecardUrl = await getDownloadURL(storageReference);
  const [settings, existingPlayers] = await Promise.all([
    getTeamSettings(),
    getPlayers(),
  ]);
  const existingNames = new Set(
    existingPlayers.map((player) => player.displayName.trim().toLowerCase()),
  );
  const newPlayerNames = new Map<string, string>();
  scorecard.innings.forEach((innings) => {
    const teamBatting = teamNameMatches(innings.battingTeam, settings.teamName);
    const performances = teamBatting ? innings.batting : innings.bowling;
    performances.forEach((performance) => {
      const displayName = performance.playerName.trim();
      const key = displayName.toLowerCase();
      if (displayName && !existingNames.has(key)) {
        newPlayerNames.set(key, displayName);
      }
    });
  });
  const batch = writeBatch(db);
  batch.set(match, {
    source: "cricheroes-pdf",
    opponent:
      getOpponentTeam(
        [
          ...scorecard.innings.map((innings) => innings.battingTeam),
          scorecard.teamA,
          scorecard.teamB,
        ],
        settings.teamName,
      ) ?? "Opponent TBC",
    teamName: settings.teamName,
    date: Timestamp.fromDate(
      scorecard.date ? new Date(`${scorecard.date}T00:00:00`) : new Date(),
    ),
    status: "completed",
    format: "T10",
    notes: scorecard.result ?? null,
    importFilename: file.name,
    scorecardFilename: file.name,
    scorecardStoragePath: storagePath,
    scorecardUrl,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  scorecard.innings.forEach((innings, index) =>
    batch.set(doc(db, "matches", match.id, "innings", String(index + 1)), {
      ...innings,
      inningsNumber: index + 1,
      teamName: settings.teamName,
      isTeamBatting: teamNameMatches(innings.battingTeam, settings.teamName),
    }),
  );
  batch.set(doc(db, "imports", match.id), {
    matchId: match.id,
    filename: file.name,
    storagePath,
    status: "imported",
    createdAt: serverTimestamp(),
  });
  newPlayerNames.forEach((displayName) =>
    batch.set(doc(collection(db, "players")), {
      firstName: displayName.split(/\s+/)[0],
      displayName,
      playerRole: "All-Rounder",
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );
  await batch.commit();
  return match.id;
}
