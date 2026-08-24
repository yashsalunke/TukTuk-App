import { Box, Button, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
export function RouteErrorPage() {
  const navigate = useNavigate();
  return (
    <Box
      sx={{ p: 3, minHeight: "100vh", display: "grid", placeItems: "center" }}
    >
      <Stack spacing={2} alignItems="center">
        <Typography variant="h4">Page not found</Typography>
        <Button variant="contained" onClick={() => navigate("/")}>
          Go home
        </Button>
      </Stack>
    </Box>
  );
}
