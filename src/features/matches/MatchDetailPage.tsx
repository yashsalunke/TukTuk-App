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
import { format } from "date-fns";
import { Navigate, useParams } from "react-router-dom";
import type { Match } from "../../models/Match";
import { getMatch } from "../../services/firebase/matches";
import { AvailabilityPanel } from "../availability/AvailabilityPanel";
import { ScorecardPanel } from "./ScorecardPanel";
import { getMatchSummary } from "../../utils/cricket/matchSummary";
export function MatchDetailPage() {
  const { matchId } = useParams();
  const [match, setMatch] = useState<Match | null>();
  useEffect(() => {
    if (matchId) void getMatch(matchId).then(setMatch);
  }, [matchId]);
  if (match === undefined)
    return (
      <Box sx={{ display: "grid", minHeight: "40vh", placeItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  if (!match) return <Navigate to="/matches" replace />;
  const summary = getMatchSummary(match.notes);
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 720, mx: "auto" }}>
      <Card>
        <CardContent>
          <Stack spacing={2.5}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Chip
                label={match.status}
                color={match.status === "completed" ? "success" : "primary"}
              />
              <Chip label={match.format ?? "Match"} variant="outlined" />
            </Stack>
            <Box>
              <Typography variant="h4">vs {match.opponent}</Typography>
              <Typography color="text.secondary" sx={{ mt: 0.75 }}>
                {format(match.date.toDate(), "EEEE, d MMMM yyyy")}
              </Typography>
            </Box>
            <Card variant="outlined" sx={{ boxShadow: "none" }}>
              <CardContent>
                <Stack spacing={0.75}>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight={800}
                  >
                    MATCH DETAILS
                  </Typography>
                  <Typography>{match.venue ?? "Venue TBC"}</Typography>
                  {match.startTime && (
                    <Typography color="text.secondary">
                      Start time: {match.startTime}
                    </Typography>
                  )}
                  {match.reportingTime && (
                    <Typography color="text.secondary">
                      Reporting: {match.reportingTime}
                    </Typography>
                  )}
                  {summary.toss && (
                    <Typography color="text.secondary">
                      Toss: {summary.toss}
                    </Typography>
                  )}
                </Stack>
              </CardContent>
            </Card>
            {match.status === "completed" && summary.result && (
              <Card
                variant="outlined"
                sx={{ boxShadow: "none", bgcolor: "primary.light" }}
              >
                <CardContent>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight={800}
                  >
                    RESULT
                  </Typography>
                  <Typography fontWeight={800} sx={{ mt: 0.25 }}>
                    {summary.result}
                  </Typography>
                </CardContent>
              </Card>
            )}
            {match.googleMapsUrl && (
              <Button
                href={match.googleMapsUrl}
                target="_blank"
                variant="outlined"
              >
                Open map
              </Button>
            )}
            {match.status === "completed" ? (
              <ScorecardPanel match={match} />
            ) : (
              <AvailabilityPanel match={match} />
            )}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
