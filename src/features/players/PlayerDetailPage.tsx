import { useEffect, useState } from "react";
import { collectionGroup, getDocs, getFirestore } from "firebase/firestore";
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
import { getTeamSettings } from "../../services/firebase/team";
import {
  aggregateStats,
  battingAverage,
  bowlingEconomy,
  strikeRate,
  type PlayerStats,
} from "../../services/cricketData/statistics";
import { firebaseApp } from "../../services/firebase/firebase";
export function PlayerDetailPage() {
  const { playerId } = useParams();
  const [player, setPlayer] = useState<Player | null>();
  const [stats, setStats] = useState<PlayerStats>();
  useEffect(() => {
    void getPlayers().then((players) =>
      setPlayer(players.find((item) => item.id === playerId) ?? null),
    );
    const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
    if (!db) return;
    void Promise.all([
      getDocs(collectionGroup(db, "innings")),
      getTeamSettings(),
    ]).then(([innings, settings]) =>
      setStats(
        aggregateStats(
          innings.docs.map((item) => item.data()),
          settings.teamName,
        ).find(
          (item) =>
            item.name.toLowerCase() === player?.displayName.toLowerCase(),
        ),
      ),
    );
  }, [playerId, player?.displayName]);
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
            <Card variant="outlined" sx={{ width: "100%", boxShadow: "none" }}>
              <CardContent>
                <Typography variant="h6">Career statistics</Typography>
                {stats ? (
                  <Stack spacing={1.5} sx={{ mt: 1.5 }}>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography color="text.secondary">Batting</Typography>
                      <Typography fontWeight={700}>
                        {stats.runs} runs · {stats.innings} innings · Avg{" "}
                        {battingAverage(stats)} · SR {strikeRate(stats)}
                      </Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography color="text.secondary">Bowling</Typography>
                      <Typography fontWeight={700}>
                        {stats.wickets} wickets · {stats.runsConceded} runs ·
                        Econ {bowlingEconomy(stats)}
                      </Typography>
                    </Stack>
                  </Stack>
                ) : (
                  <Typography color="text.secondary" sx={{ mt: 1 }}>
                    No completed-scorecard statistics yet.
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
