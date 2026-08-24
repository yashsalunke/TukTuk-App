import { useEffect, useMemo, useState, type ReactNode } from "react";
import { collectionGroup, getDocs, getFirestore } from "firebase/firestore";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { firebaseApp } from "../../services/firebase/firebase";
import { getTeamSettings } from "../../services/firebase/team";
import {
  aggregateStats,
  battingAverage,
  bowlingEconomy,
  strikeRate,
  type PlayerStats,
} from "../../services/cricketData/statistics";

type BattingSort = "runs" | "average" | "strikeRate";
type BowlingSort = "wickets" | "economy" | "runsConceded";
const sortBatting = (items: PlayerStats[], sort: BattingSort) =>
  [...items]
    .filter((item) => item.innings > 0)
    .sort(
      (a, b) =>
        ({
          runs: b.runs - a.runs,
          average: battingAverage(b) - battingAverage(a),
          strikeRate: strikeRate(b) - strikeRate(a),
        })[sort] || a.name.localeCompare(b.name),
    );
const sortBowling = (items: PlayerStats[], sort: BowlingSort) =>
  [...items]
    .filter((item) => item.bowlingBalls > 0)
    .sort(
      (a, b) =>
        ({
          wickets: b.wickets - a.wickets,
          economy: bowlingEconomy(a) - bowlingEconomy(b),
          runsConceded: b.runsConceded - a.runsConceded,
        })[sort] || a.name.localeCompare(b.name),
    );

export function StatsPage() {
  const [stats, setStats] = useState<PlayerStats[]>();
  const [teamName, setTeamName] = useState("Tuk Tuk 11");
  const [battingSort, setBattingSort] = useState<BattingSort>("runs");
  const [bowlingSort, setBowlingSort] = useState<BowlingSort>("wickets");
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  useEffect(() => {
    const db = firebaseApp ? getFirestore(firebaseApp) : undefined;
    if (!db) {
      setStats([]);
      return;
    }
    void Promise.all([
      getDocs(collectionGroup(db, "innings")),
      getTeamSettings(),
    ]).then(([snapshot, settings]) => {
      setTeamName(settings.teamName);
      setStats(
        aggregateStats(
          snapshot.docs.map((item) => item.data()),
          settings.teamName,
        ),
      );
    });
  }, []);
  const batting = useMemo(
    () => sortBatting(stats ?? [], battingSort),
    [stats, battingSort],
  );
  const bowling = useMemo(
    () => sortBowling(stats ?? [], bowlingSort),
    [stats, bowlingSort],
  );
  if (!stats)
    return (
      <Box sx={{ display: "grid", minHeight: "40vh", placeItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  const sortControl = <T extends string>(
    label: string,
    value: T,
    setValue: (next: T) => void,
    items: { value: T; label: string }[],
  ) => (
    <FormControl size="small" sx={{ minWidth: 145 }}>
      <InputLabel>{label}</InputLabel>
      <Select
        label={label}
        value={value}
        onChange={(event) => setValue(event.target.value as T)}
      >
        {items.map((item) => (
          <MenuItem key={item.value} value={item.value}>
            {item.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
  const table = (
    title: string,
    control: ReactNode,
    headers: string[],
    rows: ReactNode[],
  ) => {
    const content = (
      <>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          spacing={1}
          sx={{ mb: 1 }}
        >
          <Typography
            variant="h6"
            sx={{ display: isMobile ? "none" : "block" }}
          >
            {title}
          </Typography>
          {control}
        </Stack>
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table size="small" sx={{ minWidth: 380 }}>
            <TableHead>
              <TableRow>
                {headers.map((header) => (
                  <TableCell
                    key={header}
                    align={header === "Player" ? "left" : "right"}
                  >
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>{rows}</TableBody>
          </Table>
        </TableContainer>
      </>
    );
    return isMobile ? (
      <Accordion sx={{ minWidth: 0 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6">{title}</Typography>
        </AccordionSummary>
        <AccordionDetails>{content}</AccordionDetails>
      </Accordion>
    ) : (
      <Card sx={{ minWidth: 0 }}>
        <CardContent>{content}</CardContent>
      </Card>
    );
  };
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1180, mx: "auto", minWidth: 0 }}>
      <Stack spacing={2}>
        <Typography variant="h4">{teamName} stats</Typography>
        <Typography color="text.secondary">
          Only {teamName} player performances are shown.
        </Typography>
        {!stats.length ? (
          <Typography color="text.secondary">
            Import completed scorecards containing {teamName} to see statistics.
          </Typography>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                md: "repeat(2, minmax(0, 1fr))",
              },
              gap: 2,
              minWidth: 0,
            }}
          >
            {table(
              "Batting",
              sortControl("Sort", battingSort, setBattingSort, [
                { value: "runs", label: "Runs" },
                { value: "average", label: "Average" },
                { value: "strikeRate", label: "Strike rate" },
              ]),
              ["Player", "Inns", "Runs", "Avg", "SR"],
              batting.map((item) => (
                <TableRow key={item.name}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell align="right">{item.innings}</TableCell>
                  <TableCell align="right">{item.runs}</TableCell>
                  <TableCell align="right">{battingAverage(item)}</TableCell>
                  <TableCell align="right">{strikeRate(item)}</TableCell>
                </TableRow>
              )),
            )}
            {table(
              "Bowling",
              sortControl("Sort", bowlingSort, setBowlingSort, [
                { value: "wickets", label: "Wickets" },
                { value: "economy", label: "Economy" },
                { value: "runsConceded", label: "Runs conceded" },
              ]),
              ["Player", "Wkts", "Runs", "Eco"],
              bowling.map((item) => (
                <TableRow key={item.name}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell align="right">{item.wickets}</TableCell>
                  <TableCell align="right">{item.runsConceded}</TableCell>
                  <TableCell align="right">{bowlingEconomy(item)}</TableCell>
                </TableRow>
              )),
            )}
          </Box>
        )}
      </Stack>
    </Box>
  );
}
