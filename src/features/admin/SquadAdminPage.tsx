import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import { useParams } from "react-router-dom";
import type { Player } from "../../models/Player";
import type {
  MatchAvailability,
  SquadSelection,
} from "../../models/Availability";
import { getPlayers } from "../../services/firebase/team";
import {
  saveSelection,
  watchAvailability,
  watchSquad,
} from "../../services/firebase/availability";
export function SquadAdminPage() {
  const { matchId } = useParams();
  const [players, setPlayers] = useState<Player[]>();
  const [responses, setResponses] = useState<MatchAvailability[]>([]);
  const [squad, setSquad] = useState<SquadSelection[]>([]);
  useEffect(() => {
    void getPlayers().then(setPlayers);
    if (!matchId) return;
    const a = watchAvailability(matchId, setResponses);
    const s = watchSquad(matchId, setSquad);
    return () => {
      a?.();
      s?.();
    };
  }, [matchId]);
  if (!players || !matchId)
    return (
      <Box sx={{ display: "grid", minHeight: "40vh", placeItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  const currentMatchId = matchId;
  async function choose(
    playerId: string,
    status: "selected" | "reserve" | null,
  ) {
    await saveSelection(currentMatchId, playerId, status);
  }
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 720, mx: "auto" }}>
      <Stack spacing={2}>
        <Typography variant="h4">Playing XI</Typography>
        <Typography color="text.secondary">
          Choose available players first; selections update live.
        </Typography>
        {players
          .filter((player) => player.active)
          .map((player) => {
            const response = responses.find(
              (item) => item.playerId === player.id,
            );
            const selection = squad.find(
              (item) => item.playerId === player.id,
            )?.status;
            return (
              <Card key={player.id}>
                <CardContent>
                  <Stack spacing={1}>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography fontWeight={700}>
                        {player.displayName}
                      </Typography>
                      <Chip
                        label={response?.status ?? "No response"}
                        size="small"
                      />
                    </Stack>
                    <Stack direction="row" spacing={1}>
                      <Button
                        size="small"
                        variant={
                          selection === "selected" ? "contained" : "outlined"
                        }
                        onClick={() => void choose(player.id, "selected")}
                      >
                        Playing XI
                      </Button>
                      <Button
                        size="small"
                        variant={
                          selection === "reserve" ? "contained" : "outlined"
                        }
                        onClick={() => void choose(player.id, "reserve")}
                      >
                        Reserve
                      </Button>
                      {selection && (
                        <Button
                          size="small"
                          onClick={() => void choose(player.id, null)}
                        >
                          Clear
                        </Button>
                      )}
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
      </Stack>
    </Box>
  );
}
