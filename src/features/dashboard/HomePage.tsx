import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import { format, formatDistanceToNow } from "date-fns";
import { useNavigate } from "react-router-dom";
import type { Match } from "../../models/Match";
import { getMatches } from "../../services/firebase/matches";
import { useTeamName } from "../shared/useTeamName";

export function HomePage() {
  const [match, setMatch] = useState<Match | null>();
  const navigate = useNavigate();
  const teamName = useTeamName();
  useEffect(() => {
    void getMatches().then((matches) =>
      setMatch(
        matches.find(
          (item) =>
            item.status === "scheduled" && item.date.toDate() >= new Date(),
        ) ?? null,
      ),
    );
  }, []);
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 960, mx: "auto" }}>
      <Stack spacing={2}>
        <Box>
          <Typography variant="h4">{teamName}</Typography>
          <Typography color="text.secondary">
            Your team hub for fixtures, scorecards and player stats.
          </Typography>
        </Box>
        {match === undefined ? (
          <CircularProgress />
        ) : match ? (
          <Card sx={{ overflow: "hidden" }}>
            <CardActionArea onClick={() => navigate(`/matches/${match.id}`)}>
              <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <Typography color="primary" variant="overline" fontWeight={800}>
                  NEXT MATCH
                </Typography>
                <Typography variant="h5" sx={{ mt: 0.25 }}>
                  vs {match.opponent}
                </Typography>
                <Typography color="text.secondary">
                  {format(match.date.toDate(), "EEE, d MMM")} ·{" "}
                  {match.startTime ?? "Time TBC"}
                </Typography>
                <Typography color="text.secondary">
                  {match.venue ?? "Venue TBC"}
                </Typography>
                <Typography sx={{ mt: 1.5, fontWeight: 700 }}>
                  {formatDistanceToNow(match.date.toDate(), {
                    addSuffix: true,
                  })}
                </Typography>
              </CardContent>
            </CardActionArea>
          </Card>
        ) : (
          <Card>
            <CardContent>
              <Typography variant="h6">No upcoming matches</Typography>
              <Button sx={{ mt: 1 }} onClick={() => navigate("/matches")}>
                View matches
              </Button>
            </CardContent>
          </Card>
        )}
      </Stack>
    </Box>
  );
}
