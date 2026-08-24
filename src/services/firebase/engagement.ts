import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  where,
} from "firebase/firestore";
import type {
  FormResponse,
  Poll,
  PollResponse,
  ResponseUser,
  TeamForm,
} from "../../models/Engagement";
import { firebaseApp } from "./firebase";

const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
export async function getActiveForms(): Promise<TeamForm[]> {
  if (!db) return [];
  const snapshot = await getDocs(
    query(collection(db, "forms"), where("active", "==", true)),
  );
  return snapshot.docs.map(
    (item) => ({ id: item.id, ...item.data() }) as TeamForm,
  );
}
export async function getForm(id: string): Promise<TeamForm | null> {
  if (!db) return null;
  const snapshot = await getDoc(doc(db, "forms", id));
  return snapshot.exists()
    ? ({ id: snapshot.id, ...snapshot.data() } as TeamForm)
    : null;
}
export async function saveFormResponse(
  formId: string,
  userId: string,
  answers: Record<string, string | boolean>,
) {
  if (!db) throw new Error("Firebase is not configured.");
  await addDoc(collection(db, "formResponses"), {
    formId,
    userId,
    answers,
    createdAt: new Date(),
  });
}
export async function getAdminEngagementData() {
  if (!db)
    return {
      polls: [] as Poll[],
      forms: [] as TeamForm[],
      users: [] as ResponseUser[],
      pollResponses: [] as PollResponse[],
      formResponses: [] as FormResponse[],
    };
  const [polls, forms, users, pollResponses, formResponses] = await Promise.all(
    [
      getDocs(collection(db, "polls")),
      getDocs(collection(db, "forms")),
      getDocs(collection(db, "users")),
      getDocs(collection(db, "pollResponses")),
      getDocs(collection(db, "formResponses")),
    ],
  );
  return {
    polls: polls.docs.map((item) => ({ id: item.id, ...item.data() }) as Poll),
    forms: forms.docs.map(
      (item) => ({ id: item.id, ...item.data() }) as TeamForm,
    ),
    users: users.docs.map(
      (item) => ({ id: item.id, ...item.data() }) as ResponseUser,
    ),
    pollResponses: pollResponses.docs.map(
      (item) => ({ id: item.id, ...item.data() }) as PollResponse,
    ),
    formResponses: formResponses.docs.map(
      (item) => ({ id: item.id, ...item.data() }) as FormResponse,
    ),
  };
}
