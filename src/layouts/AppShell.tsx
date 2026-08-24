import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import EventRoundedIcon from "@mui/icons-material/EventRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import MoreRoundedIcon from "@mui/icons-material/MoreRounded";
import {
  AppBar,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Button,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
} from "@mui/material";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/AuthProvider";
import { signOutUser } from "../services/firebase/auth";
import { useTeamName } from "../features/shared/useTeamName";
const items = [
  { label: "Home", path: "/", icon: <HomeRoundedIcon /> },
  { label: "Matches", path: "/matches", icon: <EventRoundedIcon /> },
  { label: "Stats", path: "/stats", icon: <InsightsRoundedIcon /> },
  { label: "Team", path: "/team", icon: <GroupsRoundedIcon /> },
  { label: "More", path: "/more", icon: <MoreRoundedIcon /> },
];
export function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile } = useAuth();
  const teamName = useTeamName();
  const index = Math.max(
    0,
    items.findIndex((item) => item.path === location.pathname),
  );
  const home = () => navigate("/");
  return (
    <Box sx={{ minHeight: "100vh", display: "flex" }}>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: 240,
          flexShrink: 0,
          "& .MuiDrawer-paper": { width: 240, boxSizing: "border-box" },
        }}
      >
        <Toolbar>
          <Button
            onClick={home}
            sx={{
              fontWeight: 800,
              textTransform: "none",
              justifyContent: "start",
            }}
          >
            {teamName}
          </Button>
        </Toolbar>
        <List>
          {items.map((item) => (
            <ListItemButton
              key={item.path}
              selected={item.path === location.pathname}
              onClick={() => navigate(item.path)}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>
      <Box component="main" sx={{ flex: 1, minWidth: 0, pb: { xs: 9, md: 3 } }}>
        <AppBar
          position="sticky"
          elevation={0}
          color="transparent"
          sx={{
            borderBottom: "1px solid",
            borderColor: "divider",
            backdropFilter: "blur(8px)",
          }}
        >
          <Toolbar
            sx={{
              minHeight: { xs: 58, sm: 64 },
              gap: { xs: 0.25, sm: 0.75 },
              px: { xs: 1.25, sm: 3 },
            }}
          >
            <Button
              color="inherit"
              onClick={home}
              sx={{
                fontWeight: 800,
                textTransform: "none",
                fontSize: { xs: "1rem", sm: "1.1rem" },
                flexGrow: 1,
                justifyContent: "start",
                minWidth: 0,
                overflow: "hidden",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
              }}
            >
              {teamName}
            </Button>
            {profile?.role === "admin" && (
              <Button onClick={() => navigate("/admin")} size="small">
                <Box
                  component="span"
                  sx={{ display: { xs: "none", sm: "inline" } }}
                >
                  Admin panel
                </Box>
                <Box
                  component="span"
                  sx={{ display: { xs: "inline", sm: "none" } }}
                >
                  Admin
                </Box>
              </Button>
            )}
            {user ? (
              <Button onClick={() => void signOutUser()} size="small">
                Sign out
              </Button>
            ) : (
              <Button onClick={() => navigate("/login")} size="small">
                Sign in
              </Button>
            )}
          </Toolbar>
        </AppBar>
        <Outlet />
      </Box>
      <BottomNavigation
        showLabels
        value={index}
        onChange={(_, value: number) => navigate(items[value].path)}
        sx={{
          display: { xs: "flex", md: "none" },
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1200,
          borderTop: "1px solid",
          borderColor: "divider",
          boxShadow: "0 -6px 24px rgba(17, 52, 35, 0.08)",
        }}
      >
        {items.map((item) => (
          <BottomNavigationAction
            key={item.path}
            label={item.label}
            icon={item.icon}
          />
        ))}
      </BottomNavigation>
    </Box>
  );
}
