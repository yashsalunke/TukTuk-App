import { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import type { Player } from "../../models/Player";
import type { TeamSettings } from "../../models/TeamSettings";
import { getPlayers, getTeamSettings } from "../../services/firebase/team";
export function TeamPage() {
  const [settings, setSettings] = useState<TeamSettings>();
  const [players, setPlayers] = useState<Player[]>();
  const navigate = useNavigate();
  useEffect(() => {
    void Promise.all([getTeamSettings(), getPlayers()]).then(
      ([nextSettings, nextPlayers]) => {
        setSettings(nextSettings);
        setPlayers(nextPlayers);
      },
    );
  }, []);
  if (!settings || !players)
    return (
      <Box sx={{ display: "grid", minHeight: "40vh", placeItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 960, mx: "auto" }}>
      <Stack spacing={2}>
        <Card sx={{ bgcolor: "primary.main", color: "primary.contrastText" }}>
          <CardContent>
            <Typography variant="h4">{settings.teamName}</Typography>
            <Typography sx={{ opacity: 0.85 }}>
              {settings.description ?? settings.city ?? "Your team profile"}
            </Typography>
          </CardContent>
        </Card>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="baseline"
        >
          <Typography variant="h5">Players</Typography>
          <Typography color="text.secondary">{players.length} total</Typography>
        </Stack>
        {players.length ? (
          players.map((player) => (
            <Card key={player.id}>
              <CardActionArea onClick={() => navigate(`/team/${player.id}`)}>
                <CardContent
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    py: 1.5,
                  }}
                >
                  <Avatar src={player.photoURL} sx={{ width: 44, height: 44 }}>
                    {player.displayName[0]}
                  </Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography fontWeight={700}>
                      {player.displayName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {player.playerRole}
                      {player.nickname ? ` · ${player.nickname}` : ""}
                    </Typography>
                  </Box>
                  {player.jerseyNumber && (
                    <Chip label={`#${player.jerseyNumber}`} />
                  )}
                </CardContent>
              </CardActionArea>
            </Card>
          ))
        ) : (
          <Typography color="text.secondary">
            No players have been added yet.
          </Typography>
        )}
      </Stack>
    </Box>
  );
}
