import { useEffect, useState, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import type { Player, PlayerRole } from "../../models/Player";
import type { AppUser } from "../../models/AppUser";
import {
  createPlayer,
  deletePlayer,
  getPlayers,
  getUsers,
  setPlayerUserLink,
  updatePlayer,
} from "../../services/firebase/team";

const roles: PlayerRole[] = ["Batter", "Bowler", "All-Rounder", "Wicketkeeper"];
const empty = {
  displayName: "",
  playerRole: "All-Rounder" as PlayerRole,
  nickname: "",
  jerseyNumber: "",
  battingStyle: "",
  bowlingStyle: "",
  linkedUserId: "",
};

export function PlayerAdminPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<Player>();
  const [message, setMessage] = useState<string>();
  const [editorOpen, setEditorOpen] = useState(false);
  const load = () =>
    void Promise.all([getPlayers(), getUsers()])
      .then(([nextPlayers, nextUsers]) => {
        setPlayers(nextPlayers);
        setUsers(nextUsers);
      })
      .catch(() => setMessage("Unable to load players or users."));
  useEffect(load, []);
  const reset = () => {
    setForm(empty);
    setEditing(undefined);
    setEditorOpen(false);
  };
  const change = (key: keyof typeof empty, value: string) =>
    setForm({ ...form, [key]: value });
  const edit = (player: Player) => {
    setEditing(player);
    setForm({
      displayName: player.displayName,
      playerRole: player.playerRole,
      nickname: player.nickname ?? "",
      jerseyNumber: player.jerseyNumber?.toString() ?? "",
      battingStyle: player.battingStyle ?? "",
      bowlingStyle: player.bowlingStyle ?? "",
      linkedUserId: player.linkedUserId ?? "",
    });
    setEditorOpen(true);
  };
  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      const player = {
        firstName: form.displayName.trim().split(/\s+/)[0],
        displayName: form.displayName.trim(),
        playerRole: form.playerRole,
        nickname: form.nickname.trim() || undefined,
        jerseyNumber: form.jerseyNumber ? Number(form.jerseyNumber) : undefined,
        battingStyle: form.battingStyle.trim() || undefined,
        bowlingStyle: form.bowlingStyle.trim() || undefined,
        active: editing?.active ?? true,
      };
      const id = editing?.id ?? (await createPlayer(player)).id;
      if (form.linkedUserId !== (editing?.linkedUserId ?? ""))
        await setPlayerUserLink(id, form.linkedUserId || undefined);
      setMessage(editing ? "Player updated." : "Player added.");
      reset();
      load();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to save player.",
      );
    }
  }
  async function remove(player: Player) {
    if (
      !window.confirm(
        `Delete ${player.displayName}? Their linked app account will be unlinked.`,
      )
    )
      return;
    try {
      await deletePlayer(player.id);
      if (editing?.id === player.id) reset();
      setMessage("Player deleted.");
      load();
    } catch {
      setMessage("Unable to delete player.");
    }
  }
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 760, mx: "auto" }}>
      <Stack spacing={2}>
        <Typography variant="h4">Players</Typography>
        {message && (
          <Alert
            severity={
              message.includes("Unable") || message.includes("exists")
                ? "error"
                : "success"
            }
          >
            {message}
          </Alert>
        )}
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
          <Button
            variant="contained"
            onClick={() => {
              setForm(empty);
              setEditing(undefined);
              setEditorOpen(true);
            }}
          >
            Add player
          </Button>
        </Stack>
        <Dialog open={editorOpen} onClose={reset} fullWidth maxWidth="sm">
          <Card component="form" onSubmit={(event) => void submit(event)}>
            <CardContent>
              <Stack spacing={2}>
                <Typography variant="h6">
                  {editing ? "Edit player" : "Add player"}
                </Typography>
                <TextField
                  label="Player name"
                  value={form.displayName}
                  onChange={(event) =>
                    change("displayName", event.target.value)
                  }
                  required
                />
                <TextField
                  select
                  label="Role"
                  value={form.playerRole}
                  onChange={(event) => change("playerRole", event.target.value)}
                >
                  {roles.map((role) => (
                    <MenuItem key={role} value={role}>
                      {role}
                    </MenuItem>
                  ))}
                </TextField>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    label="Nickname"
                    value={form.nickname}
                    onChange={(event) => change("nickname", event.target.value)}
                    fullWidth
                  />
                  <TextField
                    label="Jersey number"
                    type="number"
                    value={form.jerseyNumber}
                    onChange={(event) =>
                      change("jerseyNumber", event.target.value)
                    }
                    fullWidth
                  />
                </Stack>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    label="Batting style"
                    value={form.battingStyle}
                    onChange={(event) =>
                      change("battingStyle", event.target.value)
                    }
                    fullWidth
                  />
                  <TextField
                    label="Bowling style"
                    value={form.bowlingStyle}
                    onChange={(event) =>
                      change("bowlingStyle", event.target.value)
                    }
                    fullWidth
                  />
                </Stack>
                <TextField
                  select
                  label="Linked app user"
                  value={form.linkedUserId}
                  onChange={(event) =>
                    change("linkedUserId", event.target.value)
                  }
                  helperText="Link only after the player has signed in at least once."
                >
                  <MenuItem value="">Not linked</MenuItem>
                  {users.map((user) => (
                    <MenuItem key={user.id} value={user.id}>
                      {user.displayName} ({user.email})
                    </MenuItem>
                  ))}
                </TextField>
                <Stack direction="row" spacing={1}>
                  <Button type="submit" variant="contained">
                    {editing ? "Save player" : "Add player"}
                  </Button>
                  {editing && <Button onClick={reset}>Cancel</Button>}
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Dialog>
        {players.map((player) => (
          <Card key={player.id}>
            <CardContent
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              <Stack sx={{ flexGrow: 1 }}>
                <Typography fontWeight={700}>{player.displayName}</Typography>
                <Typography variant="body2">
                  {player.playerRole} · {player.active ? "Active" : "Inactive"}
                  {player.linkedUserId ? " · Linked" : ""}
                </Typography>
              </Stack>
              <Button variant="outlined" onClick={() => edit(player)}>
                Edit
              </Button>
              <Button
                onClick={() =>
                  void updatePlayer(player.id, { active: !player.active }).then(
                    load,
                  )
                }
              >
                {player.active ? "Deactivate" : "Activate"}
              </Button>
              <Button color="error" onClick={() => void remove(player)}>
                Delete
              </Button>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
