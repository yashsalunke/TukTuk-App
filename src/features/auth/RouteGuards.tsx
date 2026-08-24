import { CircularProgress, Box } from "@mui/material";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthProvider";
function Loading() {
  return (
    <Box sx={{ display: "grid", minHeight: "50vh", placeItems: "center" }}>
      <CircularProgress aria-label="Checking your session" />
    </Box>
  );
}
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
export function AdminRoute() {
  const { user, profile, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  return profile?.role === "admin" ? <Outlet /> : <Navigate to="/" replace />;
}
