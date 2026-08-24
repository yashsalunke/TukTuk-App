import {
  addDoc,
  collection,
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import type { Player } from "../../models/Player";
import type { AppUser, UserRole } from "../../models/AppUser";
import type { TeamSettings } from "../../models/TeamSettings";
import { firebaseApp, isFirebaseConfigured } from "./firebase";
import { teamNameMatches } from "../cricketData/statistics";
const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
export const mockTeamSettings: TeamSettings = {
  teamName: "Tuk Tuk 11",
  shortName: "TT11",
  city: "Your City",
  primaryGround: "Home Ground",
  description: "A local team built around good cricket and good company.",
};
export const mockPlayers: Player[] = [
  {
    id: "alice",
    firstName: "Alice",
    displayName: "Alice",
    playerRole: "All-Rounder",
    jerseyNumber: 7,
    active: true,
  },
  {
    id: "bob",
    firstName: "Bob",
    displayName: "Bob",
    playerRole: "Batter",
    jerseyNumber: 18,
    active: true,
  },
  {
    id: "charlie",
    firstName: "Charlie",
    displayName: "Charlie",
    playerRole: "Bowler",
    jerseyNumber: 11,
    active: true,
  },
];
export async function getTeamSettings(): Promise<TeamSettings> {
  if (!db) return mockTeamSettings;
  const snapshot = await getDoc(doc(db, "teamSettings", "main"));
  return snapshot.exists()
    ? (snapshot.data() as TeamSettings)
    : mockTeamSettings;
}
export async function getPlayers(): Promise<Player[]> {
  if (!db) return mockPlayers;
  const snapshot = await getDocs(
    query(collection(db, "players"), orderBy("displayName")),
  );
  return snapshot.docs.map(
    (item) => ({ id: item.id, ...item.data() }) as Player,
  );
}
export async function getUsers(): Promise<AppUser[]> {
  if (!db) return [];
  const snapshot = await getDocs(collection(db, "users"));
  return snapshot.docs.map(
    (item) => ({ id: item.id, ...item.data() }) as AppUser,
  );
}
export async function updateUserRole(id: string, role: UserRole) {
  if (!db) throw new Error("Firebase is not configured.");
  await updateDoc(doc(db, "users", id), { role, updatedAt: serverTimestamp() });
}
export async function saveTeamSettings(settings: TeamSettings) {
  if (!db) throw new Error("Firebase is not configured.");
  await setDoc(
    doc(db, "teamSettings", "main"),
    { ...settings, updatedAt: serverTimestamp() },
    { merge: true },
  );
}
export async function createPlayer(
  player: Omit<Player, "id" | "createdAt" | "updatedAt">,
) {
  if (!db) throw new Error("Firebase is not configured.");
  return addDoc(collection(db, "players"), {
    ...player,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
export async function updatePlayer(id: string, player: Partial<Player>) {
  if (!db) throw new Error("Firebase is not configured.");
  await updateDoc(doc(db, "players", id), {
    ...player,
    updatedAt: serverTimestamp(),
  });
}
export async function setPlayerUserLink(playerId: string, userId?: string) {
  if (!db) throw new Error("Firebase is not configured.");
  const [players, users] = await Promise.all([getPlayers(), getUsers()]);
  if (userId && !users.some((user) => user.id === userId))
    throw new Error("Selected user no longer exists.");
  const batch = writeBatch(db);
  players
    .filter(
      (player) =>
        player.id === playerId || (userId && player.linkedUserId === userId),
    )
    .forEach((player) =>
      batch.update(doc(db, "players", player.id), {
        linkedUserId: player.id === playerId ? (userId ?? null) : null,
        updatedAt: serverTimestamp(),
      }),
    );
  users
    .filter(
      (user) => user.playerId === playerId || (userId && user.id === userId),
    )
    .forEach((user) =>
      batch.update(doc(db, "users", user.id), {
        playerId: user.id === userId ? playerId : null,
        updatedAt: serverTimestamp(),
      }),
    );
  await batch.commit();
}
export async function deletePlayer(playerId: string) {
  if (!db) throw new Error("Firebase is not configured.");
  const users = await getUsers();
  const batch = writeBatch(db);
  users
    .filter((user) => user.playerId === playerId)
    .forEach((user) =>
      batch.update(doc(db, "users", user.id), {
        playerId: null,
        updatedAt: serverTimestamp(),
      }),
    );
  batch.delete(doc(db, "players", playerId));
  await batch.commit();
}
export async function createPlayersFromScorecards() {
  if (!db) throw new Error("Firebase is not configured.");
  const [settings, players, innings] = await Promise.all([
    getTeamSettings(),
    getPlayers(),
    getDocs(collectionGroup(db, "innings")),
  ]);
  const names = new Map<string, string>();
  innings.docs.forEach((item) => {
    const data = item.data() as {
      battingTeam?: string;
      isTeamBatting?: boolean;
      batting?: { playerName?: string }[];
      bowling?: { playerName?: string }[];
    };
    const ours =
      data.isTeamBatting ??
      teamNameMatches(data.battingTeam, settings.teamName);
    const rows = ours ? data.batting : data.bowling;
    rows?.forEach((row) => {
      const name = row.playerName?.trim();
      if (name) names.set(name.toLowerCase(), name);
    });
  });
  players.forEach((player) =>
    names.delete(player.displayName.trim().toLowerCase()),
  );
  const batch = writeBatch(db);
  names.forEach((displayName) =>
    batch.set(doc(collection(db, "players")), {
      firstName: displayName.split(/\s+/)[0],
      displayName,
      playerRole: "All-Rounder",
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );
  if (names.size) await batch.commit();
  return names.size;
}
export { isFirebaseConfigured };
