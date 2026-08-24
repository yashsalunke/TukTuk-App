import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import { enableNotifications } from "../../services/firebase/notifications";

export function NotificationSettingsPage() {
  const [state, setState] = useState<"idle" | "loading" | "enabled" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");
  const enable = async () => {
    setState("loading");
    try {
      await enableNotifications();
      setState("enabled");
      setMessage("Notifications are enabled on this device.");
    } catch (error) {
      setState("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Notifications could not be enabled.",
      );
    }
  };
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 680, mx: "auto" }}>
      <Stack spacing={2}>
        <Typography variant="h4">Notifications</Typography>
        <Typography color="text.secondary">
          Receive team announcements, selection updates, and match reminders on
          this device.
        </Typography>
        {state === "enabled" && <Alert severity="success">{message}</Alert>}
        {state === "error" && <Alert severity="error">{message}</Alert>}
        <Button
          variant="contained"
          startIcon={
            state === "loading" ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              <NotificationsActiveOutlinedIcon />
            )
          }
          disabled={state === "loading" || state === "enabled"}
          onClick={() => void enable()}
        >
          {state === "loading"
            ? "Enabling…"
            : state === "enabled"
              ? "Enabled"
              : "Enable notifications"}
        </Button>
      </Stack>
    </Box>
  );
}
