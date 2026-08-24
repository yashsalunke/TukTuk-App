import { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import { Navigate, useParams } from "react-router-dom";
import type { Player } from "../../models/Player";
import { getPlayers } from "../../services/firebase/team";
export function PlayerDetailPage() {
  const { playerId } = useParams();
  const [player, setPlayer] = useState<Player | null>();
  useEffect(() => {
    void getPlayers().then((players) =>
      setPlayer(players.find((item) => item.id === playerId) ?? null),
    );
  }, [playerId]);
  if (player === undefined)
    return (
      <Box sx={{ display: "grid", minHeight: "40vh", placeItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  if (!player) return <Navigate to="/team" replace />;
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 700, mx: "auto" }}>
      <Card>
        <CardContent>
          <Stack spacing={2} alignItems="center">
            <Avatar src={player.photoURL} sx={{ width: 88, height: 88 }}>
              {player.displayName[0]}
            </Avatar>
            <Typography variant="h4">{player.displayName}</Typography>
            <Chip label={player.playerRole} color="primary" />
            {player.jerseyNumber && (
              <Typography>Jersey #{player.jerseyNumber}</Typography>
            )}
            <Typography color="text.secondary">
              Statistics and awards will be added in later phases.
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
