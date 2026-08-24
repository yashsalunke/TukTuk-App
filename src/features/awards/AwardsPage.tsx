import { useEffect, useState } from "react";
import { collection, getDocs, getFirestore } from "firebase/firestore";
import { Box, Card, CardContent, Stack, Typography } from "@mui/material";
import { firebaseApp } from "../../services/firebase/firebase";
import { getPlayers } from "../../services/firebase/team";
type Award = {
  id: string;
  title?: string;
  awardType?: string;
  description?: string;
  playerId?: string;
};
export function AwardsPage() {
  const [awards, setAwards] = useState<Award[]>();
  const [names, setNames] = useState<Record<string, string>>({});
  useEffect(() => {
    const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
    if (!db) {
      setAwards([]);
      return;
    }
    void Promise.all([getDocs(collection(db, "awards")), getPlayers()]).then(
      ([snapshot, players]) => {
        setAwards(
          snapshot.docs.map(
            (item) => ({ id: item.id, ...item.data() }) as Award,
          ),
        );
        setNames(
          Object.fromEntries(
            players.map((player) => [player.id, player.displayName]),
          ),
        );
      },
    );
  }, []);
  return (
    <Box sx={{ p: 2, maxWidth: 720, mx: "auto" }}>
      <Stack spacing={2}>
        <Typography variant="h4">Awards</Typography>
        {awards?.map((award) => (
          <Card key={award.id}>
            <CardContent>
              <Typography variant="h6">
                {award.title ?? award.awardType}
              </Typography>
              {award.playerId && (
                <Typography>
                  {names[award.playerId] ?? "Assigned player"}
                </Typography>
              )}
              <Typography color="text.secondary">
                {award.description}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
