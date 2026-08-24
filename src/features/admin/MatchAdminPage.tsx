import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Timestamp } from "firebase/firestore";
import { format } from "date-fns";
import type { Match, MatchStatus } from "../../models/Match";
import {
  createMatch,
  deleteMatch,
  getMatches,
  repairImportedOpponents,
  updateMatch,
} from "../../services/firebase/matches";

const blank = {
  opponent: "",
  date: "",
  startTime: "",
  reportingTime: "",
  availabilityDeadline: "",
  venue: "",
  format: "T20",
  overs: "20",
  notes: "",
};

export function MatchAdminPage() {
  const [form, setForm] = useState(blank);
  const [matches, setMatches] = useState<Match[]>([]);
  const [editing, setEditing] = useState<Match>();
  const [message, setMessage] = useState<string>();
  const load = () => void getMatches().then(setMatches);
  useEffect(load, []);
  const change = (event: ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [event.target.name]: event.target.value });
  const reset = () => {
    setForm(blank);
    setEditing(undefined);
  };
  function editMatch(match: Match) {
    setEditing(match);
    setForm({
      opponent: match.opponent,
      date: format(match.date.toDate(), "yyyy-MM-dd"),
      startTime: match.startTime ?? "",
      reportingTime: match.reportingTime ?? "",
      availabilityDeadline: match.availabilityDeadline
        ? format(match.availabilityDeadline.toDate(), "yyyy-MM-dd'T'HH:mm")
        : "",
      venue: match.venue ?? "",
      format: match.format ?? "Custom",
      overs: match.overs?.toString() ?? "",
      notes: match.notes ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      const changes: Omit<Match, "id" | "createdAt" | "updatedAt"> = {
        source: editing?.source ?? "manual",
        opponent: form.opponent,
        date: Timestamp.fromDate(new Date(`${form.date}T00:00:00`)),
        startTime: form.startTime || undefined,
        reportingTime: form.reportingTime || undefined,
        availabilityDeadline: form.availabilityDeadline
          ? Timestamp.fromDate(new Date(form.availabilityDeadline))
          : undefined,
        venue: form.venue || undefined,
        format: form.format || undefined,
        overs: Number(form.overs) || undefined,
        notes: form.notes || undefined,
        status: editing?.status ?? "scheduled",
      };
      if (editing) {
        await updateMatch(editing.id, changes);
        setMessage("Match details updated.");
      } else {
        await createMatch(changes);
        setMessage("Match scheduled.");
      }
      reset();
      load();
    } catch (error) {
      console.error("Unable to schedule match", error);
      setMessage(
        `Unable to schedule match: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }
  async function setStatus(match: Match, status: MatchStatus) {
    try {
      await updateMatch(match.id, { status });
      setMessage(
        status === "cancelled" ? "Match cancelled." : "Match reopened.",
      );
      load();
    } catch {
      setMessage("Unable to update match.");
    }
  }
  async function repairOpponents() {
    try {
      const repaired = await repairImportedOpponents();
      setMessage(
        repaired
          ? `${repaired} completed opponent name${repaired === 1 ? "" : "s"} rebuilt.`
          : "No completed scorecard team names were found.",
      );
      load();
    } catch {
      setMessage("Unable to rebuild completed opponent names.");
    }
  }
  async function editOpponent(match: Match) {
    const opponent = window.prompt("Opponent name", match.opponent)?.trim();
    if (!opponent || opponent === match.opponent) return;
    try {
      await updateMatch(match.id, { opponent });
      setMessage("Opponent name updated.");
      load();
    } catch {
      setMessage("Unable to update opponent name.");
    }
  }
  async function remove(match: Match) {
    if (
      !window.confirm(
        `Delete the match against ${match.opponent}? This also removes its scorecard, availability, and squad data.`,
      )
    )
      return;
    try {
      await deleteMatch(match.id);
      setMessage("Match deleted.");
      load();
    } catch {
      setMessage("You do not have permission to delete this match.");
    }
  }
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 720, mx: "auto" }}>
      <Stack spacing={2}>
        <Typography variant="h4">Manage matches</Typography>
        {message && (
          <Alert
            severity={
              message.includes("Unable") || message.includes("permission")
                ? "error"
                : "success"
            }
          >
            {message}
          </Alert>
        )}
        <Button variant="outlined" onClick={() => void repairOpponents()}>
          Rebuild completed opponent names
        </Button>
        <Card component="form" onSubmit={submit}>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6">
                {editing
                  ? `Edit match vs ${editing.opponent}`
                  : "Schedule match"}
              </Typography>
              <TextField
                label="Opponent"
                name="opponent"
                value={form.opponent}
                onChange={change}
                required
              />
              <TextField
                label="Match date"
                name="date"
                type="date"
                value={form.date}
                onChange={change}
                required
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                label="Availability deadline"
                name="availabilityDeadline"
                type="datetime-local"
                value={form.availabilityDeadline}
                onChange={change}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  label="Reporting time"
                  name="reportingTime"
                  type="time"
                  value={form.reportingTime}
                  onChange={change}
                  slotProps={{ inputLabel: { shrink: true } }}
                  fullWidth
                />
                <TextField
                  label="Start time"
                  name="startTime"
                  type="time"
                  value={form.startTime}
                  onChange={change}
                  slotProps={{ inputLabel: { shrink: true } }}
                  fullWidth
                />
              </Stack>
              <TextField
                label="Venue"
                name="venue"
                value={form.venue}
                onChange={change}
              />
              <TextField
                select
                label="Format"
                name="format"
                value={form.format}
                onChange={change}
              >
                <MenuItem value="T20">T20</MenuItem>
                <MenuItem value="T10">T10</MenuItem>
                <MenuItem value="ODI">ODI</MenuItem>
                <MenuItem value="Custom">Custom</MenuItem>
              </TextField>
              <TextField
                label="Overs"
                name="overs"
                type="number"
                value={form.overs}
                onChange={change}
              />
              <TextField
                label="Notes"
                name="notes"
                value={form.notes}
                onChange={change}
                multiline
                minRows={2}
              />
              <Stack direction="row" spacing={1}>
                <Button type="submit" variant="contained">
                  {editing ? "Save match details" : "Schedule match"}
                </Button>
                {editing && <Button onClick={reset}>Cancel</Button>}
              </Stack>
            </Stack>
          </CardContent>
        </Card>
        <Typography variant="h6">Matches</Typography>
        {matches.map((match) => (
          <Card key={match.id}>
            <CardContent
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              <Box sx={{ flexGrow: 1 }}>
                <Typography fontWeight={700}>vs {match.opponent}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {match.status}
                </Typography>
              </Box>
              <Button
                variant="outlined"
                onClick={() => void editOpponent(match)}
              >
                Edit opponent
              </Button>
              <Button variant="outlined" onClick={() => editMatch(match)}>
                Edit details
              </Button>
              <Button
                color={match.status === "cancelled" ? "primary" : "error"}
                onClick={() =>
                  void setStatus(
                    match,
                    match.status === "cancelled" ? "scheduled" : "cancelled",
                  )
                }
              >
                {match.status === "cancelled" ? "Reopen" : "Cancel"}
              </Button>
              <Button
                color="error"
                variant="outlined"
                onClick={() => void remove(match)}
              >
                Delete
              </Button>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
