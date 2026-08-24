import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import type { AppUser, UserRole } from "../../models/AppUser";
import { getUsers, updateUserRole } from "../../services/firebase/team";
import { useAuth } from "../auth/AuthProvider";

const roles: UserRole[] = ["player", "captain", "manager", "admin"];

export function MemberRolesAdminPage() {
  const [users, setUsers] = useState<AppUser[]>();
  const [message, setMessage] = useState<string>();
  const { user } = useAuth();
  const load = () =>
    void getUsers()
      .then(setUsers)
      .catch((error) =>
        setMessage(
          error instanceof Error ? error.message : "Unable to load members.",
        ),
      );
  useEffect(load, []);
  async function setRole(member: AppUser, role: UserRole) {
    if (member.id === user?.uid && role !== "admin") {
      setMessage("You cannot remove your own admin role.");
      return;
    }
    try {
      await updateUserRole(member.id, role);
      setMessage(`${member.displayName} is now ${role}.`);
      load();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to update role.",
      );
    }
  }
  if (!users)
    return (
      <Box sx={{ display: "grid", minHeight: "40vh", placeItems: "center" }}>
        <Typography color="text.secondary">Loading members…</Typography>
      </Box>
    );
  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 760, mx: "auto" }}>
      <Stack spacing={2.5}>
        <Box>
          <Typography variant="h4">Member roles</Typography>
          <Typography color="text.secondary">
            Assign player, captain, manager or admin access after a user has
            signed in.
          </Typography>
        </Box>
        {message && (
          <Alert
            severity={
              message.includes("Unable") || message.includes("cannot")
                ? "error"
                : "success"
            }
          >
            {message}
          </Alert>
        )}
        {users.map((member) => (
          <Card key={member.id}>
            <CardContent>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                alignItems={{ xs: "stretch", sm: "center" }}
              >
                <Box sx={{ flexGrow: 1 }}>
                  <Typography fontWeight={800}>{member.displayName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {member.email}
                    {member.playerId ? " · Linked to player" : ""}
                  </Typography>
                </Box>
                <TextField
                  select
                  label="Role"
                  size="small"
                  value={member.role}
                  onChange={(event) =>
                    void setRole(member, event.target.value as UserRole)
                  }
                  sx={{ minWidth: 150 }}
                >
                  {roles.map((role) => (
                    <MenuItem key={role} value={role}>
                      {role[0].toUpperCase() + role.slice(1)}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>
            </CardContent>
          </Card>
        ))}
        {!users.length && (
          <Card>
            <CardContent>
              <Typography color="text.secondary">
                No signed-in users yet.
              </Typography>
            </CardContent>
          </Card>
        )}
      </Stack>
    </Box>
  );
}
