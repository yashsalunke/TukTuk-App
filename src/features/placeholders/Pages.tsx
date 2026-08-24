import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { signInWithGoogle } from "../../services/firebase/auth";
import { isFirebaseConfigured } from "../../services/firebase/firebase";

function Page({ title, text }: { title: string; text: string }) {
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 960, mx: "auto" }}>
      <Stack spacing={2}>
        <Box>
          <Typography variant="h4">{title}</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {text}
          </Typography>
        </Box>
        <Card>
          <CardContent>
            <Chip label="Phase 1" color="primary" size="small" />
            <Typography variant="h6" sx={{ mt: 2 }}>
              Ready for the next phase
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              This screen is intentionally a polished placeholder while core
              features are built incrementally.
            </Typography>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}
export const HomePage = () => (
  <Page title="Welcome to the team" text="Your match-day home is ready." />
);
export const MatchesPage = () => (
  <Page
    title="Matches"
    text="Upcoming fixtures and match history will appear here."
  />
);
export const StatsPage = () => (
  <Page title="Stats" text="Team and player performance will appear here." />
);
export const MorePage = () => (
  <Page
    title="More"
    text="Announcements, polls, forms, awards and settings will live here."
  />
);

export function LoginPage() {
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  async function login() {
    setPending(true);
    setError(undefined);
    try {
      await signInWithGoogle();
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from?.startsWith("/") ? from : "/", { replace: true });
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 480, mx: "auto" }}>
      <Stack spacing={2}>
        <Box>
          <Typography variant="h4">Welcome back</Typography>
          <Typography color="text.secondary">
            Sign in to respond to team activities.
          </Typography>
        </Box>
        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6">Player sign-in</Typography>
              {!isFirebaseConfigured && (
                <Alert severity="info">
                  Firebase setup is required before sign-in can be used.
                </Alert>
              )}
              {error && <Alert severity="error">{error}</Alert>}
              <Button
                variant="contained"
                size="large"
                onClick={() => void login()}
                disabled={!isFirebaseConfigured || pending}
              >
                {pending ? "Signing in…" : "Continue with Google"}
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}
