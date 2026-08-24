import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { deleteObject, getStorage, ref } from "firebase/storage";
import type { Match } from "../../models/Match";
import { getOpponentTeam } from "../cricketData/scorecardTeams";
import { getTeamSettings } from "./team";
import { firebaseApp } from "./firebase";
const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
const storage = firebaseApp ? getStorage(firebaseApp) : undefined;
const mockDate = Timestamp.fromDate(new Date(Date.now() + 7 * 86400000));
export const mockMatches: Match[] = [
  {
    id: "riverside-xi",
    source: "manual",
    opponent: "Riverside XI",
    date: mockDate,
    startTime: "08:00",
    reportingTime: "07:15",
    venue: "Home Ground",
    format: "T20",
    overs: 20,
    homeAway: "home",
    status: "scheduled",
  },
];
export async function getMatches() {
  if (!db) return mockMatches;
  const snapshot = await getDocs(
    query(collection(db, "matches"), orderBy("date", "asc")),
  );
  return snapshot.docs.map(
    (item) => ({ id: item.id, ...item.data() }) as Match,
  );
}
export async function getMatch(id: string) {
  return (await getMatches()).find((match) => match.id === id) ?? null;
}
export async function createMatch(
  match: Omit<Match, "id" | "createdAt" | "updatedAt">,
) {
  if (!db) throw new Error("Firebase is not configured.");
  const values = Object.fromEntries(
    Object.entries(match).filter(([, value]) => value !== undefined),
  );
  await addDoc(collection(db, "matches"), {
    ...values,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
}
export async function updateMatch(id: string, changes: Partial<Match>) {
  if (!db) throw new Error("Firebase is not configured.");
  await updateDoc(doc(db, "matches", id), {
    ...changes,
    updatedAt: Timestamp.now(),
  });
}
export async function repairImportedOpponents() {
  if (!db) throw new Error("Firebase is not configured.");
  const [settings, matches] = await Promise.all([
    getTeamSettings(),
    getMatches(),
  ]);
  const repairs = (
    await Promise.all(
      matches
        .filter((item) => item.status === "completed")
        .map(async (match) => {
          const innings = await getDocs(
            collection(db, "matches", match.id, "innings"),
          );
          const opponent = getOpponentTeam(
            innings.docs.map((item) => String(item.data().battingTeam ?? "")),
            settings.teamName,
          );
          return opponent ? { id: match.id, opponent } : null;
        }),
    )
  ).filter((item): item is { id: string; opponent: string } => Boolean(item));
  await Promise.all(
    repairs.map((item) => updateMatch(item.id, { opponent: "" })),
  );
  await Promise.all(
    repairs.map((item) => updateMatch(item.id, { opponent: item.opponent })),
  );
  return repairs.length;
}
export async function deleteMatch(id: string) {
  if (!db) throw new Error("Firebase is not configured.");
  const matchReference = doc(db, "matches", id);
  const [match, innings, availability, selections] = await Promise.all([
    getDoc(matchReference),
    getDocs(collection(db, "matches", id, "innings")),
    getDocs(query(collection(db, "availability"), where("matchId", "==", id))),
    getDocs(
      query(collection(db, "squadSelections"), where("matchId", "==", id)),
    ),
  ]);
  const storagePath = match.data()?.scorecardStoragePath as string | undefined;
  if (storage && storagePath)
    await deleteObject(ref(storage, storagePath)).catch(() => undefined);
  const batch = writeBatch(db);
  innings.docs.forEach((item) => batch.delete(item.ref));
  availability.docs.forEach((item) => batch.delete(item.ref));
  selections.docs.forEach((item) => batch.delete(item.ref));
  batch.delete(matchReference);
  await batch.commit();
}
