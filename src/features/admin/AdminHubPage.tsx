import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Stack,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
const tools = [
  {
    title: "Team settings",
    description: "Name, ground and team profile",
    path: "/admin/settings",
  },
  {
    title: "Players",
    description: "Player records and app-account links",
    path: "/admin/players",
  },
  {
    title: "Member roles",
    description: "Assign admin, captain, manager or player access",
    path: "/admin/members",
  },
  {
    title: "Matches",
    description: "Fixtures, availability and squad actions",
    path: "/admin/matches",
  },
  {
    title: "Scorecard imports",
    description: "Upload and review completed match scorecards",
    path: "/admin/imports",
  },
  {
    title: "Announcements",
    description: "Share team updates",
    path: "/admin/announcements",
  },
  {
    title: "Polls, forms and awards",
    description: "Create engagement and recognition items",
    path: "/admin/engagement",
  },
  {
    title: "Responses",
    description: "Review poll votes and form submissions",
    path: "/admin/responses",
  },
];
export function AdminHubPage() {
  const navigate = useNavigate();
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 960, mx: "auto" }}>
      <Stack spacing={2}>
        <Typography variant="h4">Admin panel</Typography>
        {tools.map((tool) => (
          <Card key={tool.path}>
            <CardActionArea onClick={() => navigate(tool.path)}>
              <CardContent>
                <Typography variant="h6">{tool.title}</Typography>
                <Typography
                  color="text.secondary"
                  variant="body2"
                  sx={{ mt: 0.5 }}
                >
                  {tool.description}
                </Typography>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
