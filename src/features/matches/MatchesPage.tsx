import { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import type { Match } from "../../models/Match";
import { getMatches } from "../../services/firebase/matches";
import { getMatchSummary } from "../../utils/cricket/matchSummary";
export function MatchesPage() {
  const [matches, setMatches] = useState<Match[]>();
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    void getMatches().then(setMatches);
  }, []);
  if (!matches)
    return (
      <Box sx={{ display: "grid", minHeight: "40vh", placeItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  const visible = matches.filter((match) =>
    match.opponent.toLowerCase().includes(search.toLowerCase()),
  );
  const upcoming = visible
    .filter((match) => match.status === "scheduled")
    .sort((a, b) => a.date.toMillis() - b.date.toMillis());
  const completed = visible
    .filter((match) => match.status === "completed")
    .sort((a, b) => b.date.toMillis() - a.date.toMillis());
  const cards = (items: Match[]) =>
    items.map((match) => {
      const summary = getMatchSummary(match.notes);
      return (
        <Card key={match.id}>
          <CardActionArea onClick={() => navigate(`/matches/${match.id}`)}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={1}
              >
                <Box>
                  <Typography variant="h6">vs {match.opponent}</Typography>
                  <Typography color="text.secondary">
                    {format(match.date.toDate(), "EEE, d MMM yyyy")} ·{" "}
                    {match.startTime ?? "Time TBC"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {match.venue ?? "Venue TBC"}
                  </Typography>
                  {match.status === "completed" && summary.result && (
                    <Box
                      sx={{
                        mt: 1.25,
                        pt: 1.25,
                        borderTop: "1px solid",
                        borderColor: "divider",
                      }}
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        fontWeight={800}
                      >
                        RESULT
                      </Typography>
                      <Typography variant="body2" fontWeight={700}>
                        {summary.result}
                      </Typography>
                    </Box>
                  )}
                </Box>
                <Chip label={match.format ?? "Match"} color="primary" />
              </Stack>
            </CardContent>
          </CardActionArea>
        </Card>
      );
    });
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 960, mx: "auto" }}>
      <Stack spacing={2}>
        <Box>
          <Typography variant="h4">Matches</Typography>
          <Typography color="text.secondary">Fixtures and results</Typography>
        </Box>
        <TextField
          size="small"
          label="Search opponent"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Typography variant="h6">Upcoming fixtures</Typography>
        {upcoming.length ? (
          cards(upcoming)
        ) : (
          <Typography color="text.secondary">
            No upcoming matches scheduled.
          </Typography>
        )}
        <Typography variant="h6">Recent results</Typography>
        {completed.length ? (
          cards(completed)
        ) : (
          <Typography color="text.secondary">
            No completed matches imported yet.
          </Typography>
        )}
      </Stack>
    </Box>
  );
}
