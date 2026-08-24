import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  getFirestore,
  orderBy,
  query,
} from "firebase/firestore";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import type { Match } from "../../models/Match";
import { cleanTeamName } from "../../services/cricketData/scorecardTeams";
import { firebaseApp } from "../../services/firebase/firebase";
import { ballsToOvers } from "../../utils/cricket/overs";

interface Innings {
  inningsNumber: number;
  battingTeam: string;
  runs: number;
  wickets: number;
  batting: { playerName: string; runs: number; balls: number }[];
  bowling: {
    playerName: string;
    balls?: number;
    wickets: number;
    runsConceded: number;
  }[];
}

function BattingTable({ players }: { players: Innings["batting"] }) {
  return (
    <TableContainer>
      <Table size="small" aria-label="Batting scorecard" sx={{ minWidth: 360 }}>
        <TableHead>
          <TableRow>
            <TableCell>Batter</TableCell>
            <TableCell align="right">R</TableCell>
            <TableCell align="right">B</TableCell>
            <TableCell align="right">SR</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {players.map((player, index) => (
            <TableRow key={`${player.playerName}-${index}`}>
              <TableCell>{player.playerName}</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                {player.runs}
              </TableCell>
              <TableCell align="right">{player.balls}</TableCell>
              <TableCell align="right">
                {player.balls
                  ? ((player.runs / player.balls) * 100).toFixed(1)
                  : "-"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

function BowlingTable({ players }: { players: Innings["bowling"] }) {
  return (
    <TableContainer>
      <Table size="small" aria-label="Bowling scorecard" sx={{ minWidth: 410 }}>
        <TableHead>
          <TableRow>
            <TableCell>Bowler</TableCell>
            <TableCell align="right">W</TableCell>
            <TableCell align="right">R</TableCell>
            <TableCell align="right">O</TableCell>
            <TableCell align="right">Econ</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {players.map((player, index) => (
            <TableRow key={`${player.playerName}-${index}`}>
              <TableCell>{player.playerName}</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                {player.wickets}
              </TableCell>
              <TableCell align="right">{player.runsConceded}</TableCell>
              <TableCell align="right">
                {player.balls === undefined ? "-" : ballsToOvers(player.balls)}
              </TableCell>
              <TableCell align="right">
                {player.balls
                  ? ((player.runsConceded * 6) / player.balls).toFixed(2)
                  : "-"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export function ScorecardPanel({ match }: { match: Match }) {
  const [innings, setInnings] = useState<Innings[]>();
  useEffect(() => {
    const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
    if (!db) {
      setInnings([]);
      return;
    }
    void getDocs(
      query(
        collection(db, "matches", match.id, "innings"),
        orderBy("inningsNumber"),
      ),
    ).then((snapshot) =>
      setInnings(snapshot.docs.map((item) => item.data() as Innings)),
    );
  }, [match.id]);
  if (!innings) return <CircularProgress size={24} />;
  if (!innings.length)
    return (
      <Typography color="text.secondary">
        Scorecard is unavailable for this match.
      </Typography>
    );
  return (
    <Box>
      <Typography variant="h6" sx={{ mt: 2 }}>
        Scorecard
      </Typography>
      {match.scorecardUrl && (
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          sx={{ mt: 1 }}
        >
          <Button
            component="a"
            href={match.scorecardUrl}
            target="_blank"
            rel="noreferrer"
            variant="outlined"
            startIcon={<OpenInNewOutlinedIcon />}
          >
            View scorecard PDF
          </Button>
          <Button
            component="a"
            href={match.scorecardUrl}
            download={match.scorecardFilename ?? "scorecard.pdf"}
            variant="contained"
            startIcon={<DownloadOutlinedIcon />}
          >
            Download scorecard
          </Button>
        </Stack>
      )}
      <Stack spacing={2} sx={{ mt: 1.5 }}>
        {innings.map((item) => (
          <Card key={item.inningsNumber} variant="outlined">
            <CardContent>
              <Stack spacing={1.5}>
                <Stack
                  direction="row"
                  alignItems="baseline"
                  justifyContent="space-between"
                  spacing={1}
                >
                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      fontWeight={800}
                    >
                      INNINGS {item.inningsNumber}
                    </Typography>
                    <Typography variant="h6">
                      {cleanTeamName(item.battingTeam)}
                    </Typography>
                  </Box>
                  <Typography variant="h5" color="primary">
                    {item.runs}/{item.wickets}
                  </Typography>
                </Stack>
                <Divider />
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight={800}
                  >
                    BATTING
                  </Typography>
                  <BattingTable players={item.batting} />
                </Box>
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight={800}
                  >
                    BOWLING
                  </Typography>
                  <BowlingTable players={item.bowling} />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
