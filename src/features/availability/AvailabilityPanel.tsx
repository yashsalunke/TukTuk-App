import { useEffect, useState } from "react";
import { Alert, Box, Button, Stack, Typography } from "@mui/material";
import type { Match } from "../../models/Match";
import type { Player } from "../../models/Player";
import {
  watchAvailability,
  saveAvailability,
} from "../../services/firebase/availability";
import { getPlayers } from "../../services/firebase/team";
import { useAuth } from "../auth/AuthProvider";
export function AvailabilityPanel({ match }: { match: Match }) {
  const { user, profile } = useAuth();
  const [players, setPlayers] = useState<Player[]>([]);
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState<string>();
  useEffect(() => {
    void getPlayers().then(setPlayers);
    if (!user) return;
    return watchAvailability(match.id, (items) => setCount(items.length));
  }, [match.id, user]);
  const playerId =
    profile?.playerId ??
    players.find((item) => item.linkedUserId === user?.uid)?.id;
  async function respond(status: "available" | "maybe" | "unavailable") {
    if (!user) {
      setMessage("Sign in to submit your availability.");
      return;
    }
    if (!playerId) {
      setMessage("Your account is not linked to a player yet.");
      return;
    }
    try {
      await saveAvailability(match.id, playerId, status);
      setMessage("Availability saved.");
    } catch {
      setMessage("You do not have permission to save availability.");
    }
  }
  return (
    <Box>
      <Stack spacing={1} sx={{ mt: 2 }}>
        <Typography variant="h6">Availability</Typography>
        {user && (
          <Typography color="text.secondary">
            {count} response{count === 1 ? "" : "s"} received
          </Typography>
        )}
        {message && <Alert severity="info">{message}</Alert>}
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
          <Button
            color="success"
            variant="outlined"
            onClick={() => void respond("available")}
          >
            Available
          </Button>
          <Button
            color="warning"
            variant="outlined"
            onClick={() => void respond("maybe")}
          >
            Maybe
          </Button>
          <Button
            color="inherit"
            variant="outlined"
            onClick={() => void respond("unavailable")}
          >
            Not available
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
