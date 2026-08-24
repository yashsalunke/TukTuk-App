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
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { firebaseApp } from "../../services/firebase/firebase";
export function EngagementAdminPage() {
  const [kind, setKind] = useState("poll");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [playerId, setPlayerId] = useState("");
  const [message, setMessage] = useState<string>();
  async function submit(event: FormEvent) {
    event.preventDefault();
    const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
    if (!db) return;
    const fields = details
      .split("\n")
      .filter(Boolean)
      .map((line, index) => {
        const [label, type = "text", required = "false"] = line
          .split("|")
          .map((item) => item.trim());
        return {
          id: String(index + 1),
          label,
          type,
          required: required === "required",
        };
      });
    const data =
      kind === "poll"
        ? {
            title,
            description: details,
            options: details.split("\n").filter(Boolean),
            active: true,
            createdAt: serverTimestamp(),
          }
        : kind === "form"
          ? {
              title,
              description: "Team form",
              active: true,
              fields,
              createdAt: serverTimestamp(),
            }
          : {
              title,
              description: details,
              awardType: title,
              playerId: playerId || null,
              createdAt: serverTimestamp(),
            };
    try {
      await addDoc(
        collection(db, kind === "award" ? "awards" : `${kind}s`),
        data,
      );
      setTitle("");
      setDetails("");
      setPlayerId("");
      setMessage(
        `${kind === "form" ? "Form" : kind === "poll" ? "Poll" : "Award"} created successfully.`,
      );
    } catch (error) {
      setMessage(
        `Unable to create item: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }
  return (
    <Box sx={{ p: 2, maxWidth: 700, mx: "auto" }}>
      <Card component="form" onSubmit={(event) => void submit(event)}>
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h4">Create team item</Typography>
            {message && (
              <Alert
                severity={message.startsWith("Unable") ? "error" : "success"}
              >
                {message}
              </Alert>
            )}
            <TextField
              select
              label="Type"
              value={kind}
              onChange={(event) => setKind(event.target.value)}
            >
              <MenuItem value="poll">Poll</MenuItem>
              <MenuItem value="form">Form</MenuItem>
              <MenuItem value="award">Award</MenuItem>
            </TextField>
            <TextField
              label="Title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
            {kind === "form" && (
              <Typography variant="body2" color="text.secondary">
                Add one field per line, for example: Player name | text |
                required
              </Typography>
            )}
            {kind === "award" && (
              <TextField
                label="Player document ID"
                value={playerId}
                onChange={(event) => setPlayerId(event.target.value)}
              />
            )}
            <TextField
              label={
                kind === "poll"
                  ? "Options, one per line"
                  : kind === "form"
                    ? "Fields: Label | text or number | required"
                    : "Description"
              }
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              multiline
              minRows={4}
            />
            <Button type="submit" variant="contained">
              Create
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
