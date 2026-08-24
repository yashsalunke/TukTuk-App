import {
  collection,
  doc,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import type {
  MatchAvailability,
  AvailabilityStatus,
  SquadSelection,
} from "../../models/Availability";
import { firebaseApp } from "./firebase";
const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
export function watchAvailability(
  matchId: string,
  callback: (items: MatchAvailability[]) => void,
): Unsubscribe | undefined {
  if (!db) {
    callback([]);
    return;
  }
  return onSnapshot(
    query(collection(db, "availability"), where("matchId", "==", matchId)),
    (snapshot) =>
      callback(
        snapshot.docs.map(
          (item) => ({ id: item.id, ...item.data() }) as MatchAvailability,
        ),
      ),
  );
}
export function watchSquad(
  matchId: string,
  callback: (items: SquadSelection[]) => void,
): Unsubscribe | undefined {
  if (!db) {
    callback([]);
    return;
  }
  return onSnapshot(
    query(collection(db, "squadSelections"), where("matchId", "==", matchId)),
    (snapshot) =>
      callback(
        snapshot.docs.map(
          (item) => ({ id: item.id, ...item.data() }) as SquadSelection,
        ),
      ),
  );
}
export async function saveAvailability(
  matchId: string,
  playerId: string,
  status: AvailabilityStatus,
  comment?: string,
) {
  if (!db) throw new Error("Firebase is not configured.");
  await setDoc(
    doc(db, "availability", `${matchId}_${playerId}`),
    {
      matchId,
      playerId,
      status,
      comment: comment || null,
      respondedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}
export async function saveSelection(
  matchId: string,
  playerId: string,
  status: "selected" | "reserve" | null,
) {
  if (!db) throw new Error("Firebase is not configured.");
  await setDoc(doc(db, "squadSelections", `${matchId}_${playerId}`), {
    matchId,
    playerId,
    status,
    updatedAt: serverTimestamp(),
  });
}
