import { useEffect, useState } from "react";
import {
  collection,
  doc,
  getDocs,
  getFirestore,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Typography,
} from "@mui/material";
import { firebaseApp } from "../../services/firebase/firebase";
import { useAuth } from "../auth/AuthProvider";
type Poll = {
  id: string;
  title: string;
  description?: string;
  options: string[];
  active: boolean;
};
export function PollPage() {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [message, setMessage] = useState<string>();
  const { user } = useAuth();
  useEffect(() => {
    const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
    if (!db) return;
    void getDocs(
      query(collection(db, "polls"), where("active", "==", true)),
    ).then((snapshot) =>
      setPolls(
        snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as Poll),
      ),
    );
  }, []);
  async function vote(pollId: string, option: string) {
    const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
    if (!user) {
      setMessage("Sign in to vote.");
      return;
    }
    if (!db) return;
    try {
      await setDoc(
        doc(db, "pollResponses", `${pollId}_${user.uid}`),
        { pollId, option, userId: user.uid, updatedAt: new Date() },
        { merge: true },
      );
      setMessage("Your vote was saved.");
    } catch {
      setMessage("You do not have permission to vote in this poll.");
    }
  }
  return (
    <Box sx={{ p: 2, maxWidth: 720, mx: "auto" }}>
      <Stack spacing={2}>
        <Typography variant="h4">Polls</Typography>
        {message && <Alert severity="info">{message}</Alert>}
        {polls.map((poll) => (
          <Card key={poll.id}>
            <CardContent>
              <Stack spacing={1}>
                <Typography variant="h6">{poll.title}</Typography>
                {poll.options.map((option) => (
                  <Button
                    key={option}
                    variant="outlined"
                    onClick={() => void vote(poll.id, option)}
                  >
                    {option}
                  </Button>
                ))}
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
