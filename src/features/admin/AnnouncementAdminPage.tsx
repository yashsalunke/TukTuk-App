import { useState, type FormEvent } from "react";
import {
  addDoc,
  collection,
  getFirestore,
  serverTimestamp,
} from "firebase/firestore";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { firebaseApp } from "../../services/firebase/firebase";
export function AnnouncementAdminPage() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<string>();
  async function submit(event: FormEvent) {
    event.preventDefault();
    const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
    if (!db) {
      setResult("Firebase is not configured.");
      return;
    }
    await addDoc(collection(db, "announcements"), {
      title,
      message,
      priority: "normal",
      createdAt: serverTimestamp(),
    });
    setTitle("");
    setMessage("");
    setResult("Announcement published.");
  }
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 700, mx: "auto" }}>
      <Stack spacing={2}>
        <Typography variant="h4">Announcements</Typography>
        {result && (
          <Alert
            severity={
              result === "Announcement published." ? "success" : "error"
            }
          >
            {result}
          </Alert>
        )}
        <Card component="form" onSubmit={(event) => void submit(event)}>
          <CardContent>
            <Stack spacing={2}>
              <TextField
                label="Title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
              />
              <TextField
                label="Message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                required
                multiline
                minRows={4}
              />
              <Button variant="contained" type="submit">
                Publish announcement
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}
