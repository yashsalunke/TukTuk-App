import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import type { TeamSettings } from "../../models/TeamSettings";
import {
  getTeamSettings,
  isFirebaseConfigured,
  saveTeamSettings,
} from "../../services/firebase/team";
export function TeamAdminPage() {
  const [settings, setSettings] = useState<TeamSettings>();
  const [message, setMessage] = useState<string>();
  useEffect(() => {
    void getTeamSettings().then(setSettings);
  }, []);
  if (!settings) return null;
  const currentSettings = settings;
  const change = (event: ChangeEvent<HTMLInputElement>) =>
    setSettings({
      ...currentSettings,
      [event.target.name]: event.target.value,
    });
  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      await saveTeamSettings(currentSettings);
      setMessage("Team settings saved.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to save settings.",
      );
    }
  }
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 720, mx: "auto" }}>
      <Stack spacing={2}>
        <Box>
          <Typography variant="h4">Admin</Typography>
          <Typography color="text.secondary">
            Manage your team’s core information.
          </Typography>
        </Box>
        {!isFirebaseConfigured && (
          <Alert severity="info">
            Development values are shown. Add Firebase configuration to save
            changes.
          </Alert>
        )}
        {message && (
          <Alert
            severity={message === "Team settings saved." ? "success" : "error"}
          >
            {message}
          </Alert>
        )}
        <Card component="form" onSubmit={submit}>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6">Team settings</Typography>
              <TextField
                label="Team name"
                name="teamName"
                value={currentSettings.teamName}
                onChange={change}
                required
              />
              <TextField
                label="Short name"
                name="shortName"
                value={currentSettings.shortName ?? ""}
                onChange={change}
              />
              <TextField
                label="City"
                name="city"
                value={currentSettings.city ?? ""}
                onChange={change}
              />
              <TextField
                label="Primary ground"
                name="primaryGround"
                value={currentSettings.primaryGround ?? ""}
                onChange={change}
              />
              <TextField
                label="Description"
                name="description"
                value={currentSettings.description ?? ""}
                onChange={change}
                multiline
                minRows={3}
              />
              <Button
                type="submit"
                variant="contained"
                disabled={!isFirebaseConfigured}
              >
                Save settings
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}
