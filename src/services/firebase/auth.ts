import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import {
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import type { AppUser } from "../../models/AppUser";
import { firebaseApp } from "./firebase";

export const auth = firebaseApp ? getAuth(firebaseApp) : undefined;
const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
export async function signInWithGoogle() {
  if (!auth || !db)
    throw new Error(
      "Firebase is not configured. Add the VITE_FIREBASE_* values to .env.",
    );
  const result = await signInWithPopup(auth, new GoogleAuthProvider());
  const reference = doc(db, "users", result.user.uid);
  const existing = await getDoc(reference);
  if (!existing.exists())
    await setDoc(reference, {
      displayName: result.user.displayName ?? "Team Player",
      email: result.user.email ?? "",
      photoURL: result.user.photoURL ?? null,
      role: "player",
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  else
    await setDoc(
      reference,
      {
        displayName: result.user.displayName ?? "Team Player",
        email: result.user.email ?? "",
        photoURL: result.user.photoURL ?? null,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  return result.user;
}
export async function signOutUser() {
  if (auth) await signOut(auth);
}
export async function getUserProfile(uid: string): Promise<AppUser | null> {
  if (!db) return null;
  const snapshot = await getDoc(doc(db, "users", uid));
  return snapshot.exists()
    ? ({ id: snapshot.id, ...snapshot.data() } as AppUser)
    : null;
}
