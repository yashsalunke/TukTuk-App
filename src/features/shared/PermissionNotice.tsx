import { useEffect, useState } from "react";
import { Alert, Snackbar } from "@mui/material";

function isPermissionError(value: unknown) {
  return (
    typeof value === "object" &&
    value !== null &&
    "code" in value &&
    (value as { code?: string }).code === "permission-denied"
  );
}

export function PermissionNotice() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = (event: PromiseRejectionEvent) => {
      if (isPermissionError(event.reason)) setOpen(true);
    };
    window.addEventListener("unhandledrejection", show);
    return () => window.removeEventListener("unhandledrejection", show);
  }, []);
  return (
    <Snackbar
      open={open}
      autoHideDuration={7000}
      onClose={() => setOpen(false)}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
    >
      <Alert severity="warning" variant="filled" onClose={() => setOpen(false)}>
        You do not have permission for that action. Sign in or contact a team
        administrator.
      </Alert>
    </Snackbar>
  );
}
