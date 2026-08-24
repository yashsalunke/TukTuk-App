import { createTheme } from "@mui/material/styles";
export const theme = createTheme({
  palette: {
    primary: {
      main: "#0b5d3b",
      dark: "#06432a",
      light: "#dcefe5",
      contrastText: "#fff",
    },
    secondary: { main: "#d0a447" },
    background: { default: "#f4f7f5", paper: "#fff" },
    divider: "#dce6e0",
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily:
      "Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
    h4: {
      fontWeight: 800,
      fontSize: "clamp(1.6rem, 6vw, 2.1rem)",
      lineHeight: 1.15,
    },
    h5: { fontWeight: 800, lineHeight: 1.2 },
    h6: { fontWeight: 750, lineHeight: 1.25 },
    body1: { lineHeight: 1.55 },
    body2: { lineHeight: 1.45 },
    button: { fontWeight: 700, textTransform: "none" },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { color: "#163025", backgroundColor: "#f4f7f5" },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: "1px solid #e0e9e3",
          boxShadow: "0 4px 18px rgba(17, 52, 35, 0.06)",
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: { padding: 18, "&:last-child": { paddingBottom: 18 } },
      },
    },
    MuiButton: {
      styleOverrides: { root: { minHeight: 40, borderRadius: 10 } },
    },
    MuiTextField: { defaultProps: { fullWidth: true } },
    MuiChip: { styleOverrides: { root: { fontWeight: 700 } } },
    MuiBottomNavigation: { styleOverrides: { root: { height: 68 } } },
  },
});
