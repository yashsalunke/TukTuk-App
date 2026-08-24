import { useEffect, useState } from "react";
import { collection, getDocs, getFirestore } from "firebase/firestore";
import { Box, Card, CardContent, Stack, Typography } from "@mui/material";
import { firebaseApp } from "../../services/firebase/firebase";
export function PollResultsPage() {
  const [rows, setRows] = useState<Record<string, number>>({});
  useEffect(() => {
    const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
    if (!db) return;
    void getDocs(collection(db, "pollResponses")).then((snapshot) => {
      const next: Record<string, number> = {};
      snapshot.docs.forEach((item) => {
        const option = String(item.data().option ?? "Unknown");
        next[option] = (next[option] ?? 0) + 1;
      });
      setRows(next);
    });
  }, []);
  return (
    <Box sx={{ p: 2, maxWidth: 720, mx: "auto" }}>
      <Stack spacing={2}>
        <Typography variant="h4">Poll results</Typography>
        {Object.entries(rows).map(([option, count]) => (
          <Card key={option}>
            <CardContent>
              <Typography>
                {option}: {count} vote(s)
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
