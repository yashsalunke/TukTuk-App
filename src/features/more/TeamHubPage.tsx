import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  getFirestore,
  orderBy,
  query,
} from "firebase/firestore";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { firebaseApp } from "../../services/firebase/firebase";
type Item = {
  id: string;
  title?: string;
  message?: string;
  awardType?: string;
  description?: string;
  closingDate?: { toDate(): Date };
};
async function load(name: string): Promise<Item[]> {
  const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
  if (!db) return [];
  try {
    const snapshot = await getDocs(
      query(collection(db, name), orderBy("createdAt", "desc")),
    );
    return snapshot.docs.map(
      (item) => ({ id: item.id, ...item.data() }) as Item,
    );
  } catch {
    return [];
  }
}
export function TeamHubPage() {
  const [announcements, setAnnouncements] = useState<Item[]>();
  const [polls, setPolls] = useState<Item[]>();
  const [forms, setForms] = useState<Item[]>();
  const [awards, setAwards] = useState<Item[]>();
  useEffect(() => {
    void Promise.all([
      load("announcements"),
      load("polls"),
      load("forms"),
      load("awards"),
    ]).then(([a, p, f, w]) => {
      setAnnouncements(a);
      setPolls(p);
      setForms(f);
      setAwards(w);
    });
  }, []);
  if (!announcements || !polls || !forms || !awards)
    return (
      <Box sx={{ display: "grid", minHeight: "40vh", placeItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  const section = (title: string, items: Item[], empty: string) => (
    <>
      <Typography variant="h6">{title}</Typography>
      {items.length ? (
        items.map((item) => (
          <Card key={item.id}>
            <CardContent>
              <Typography fontWeight={800}>
                {item.title ?? item.awardType ?? "Team update"}
              </Typography>
              <Typography color="text.secondary">
                {item.message ??
                  item.description ??
                  "Open this item for details."}
              </Typography>
            </CardContent>
          </Card>
        ))
      ) : (
        <Alert severity="info">{empty}</Alert>
      )}
    </>
  );
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 960, mx: "auto" }}>
      <Stack spacing={2}>
        <Typography variant="h4">More</Typography>
        <Chip label="Team hub" color="primary" sx={{ alignSelf: "start" }} />
        <Button
          component={RouterLink}
          to="/notifications"
          variant="outlined"
          sx={{ alignSelf: "start" }}
        >
          Notification settings
        </Button>
        <Button
          component={RouterLink}
          to="/forms"
          variant="contained"
          sx={{ alignSelf: "start" }}
        >
          Open team forms
        </Button>
        {section("Announcements", announcements, "No active announcements.")}
        {section("Polls", polls, "No active polls.")}
        {section("Forms", forms, "No forms to complete.")}
        {section("Awards", awards, "No awards recorded yet.")}
      </Stack>
    </Box>
  );
}
