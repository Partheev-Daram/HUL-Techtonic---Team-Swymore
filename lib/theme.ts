import { createTheme } from "@mui/material/styles";

// ============================================================
// NEXUS design system, mapped onto an MUI dark theme.
// Palette from the build spec §2.1; fonts loaded via next/font
// as CSS variables in app/layout.tsx.
// ============================================================

const COLORS = {
  void: "#05070D",
  surface: "#0B101C",
  surfaceHi: "#121A2B",
  rule: "#1E293F",
  signal: "#00E5A0",
  alert: "#FF3B5C",
  caution: "#FFB020",
  trace: "#4DA6FF",
  text: "#C9D1E0",
  textDim: "#6B7A99",
  textGhost: "#2E3A52",
};

const mono = "var(--font-jetbrains-mono), ui-monospace, monospace";
const display = "var(--font-space-grotesk), system-ui, sans-serif";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: COLORS.signal, contrastText: "#04120C" },
    secondary: { main: COLORS.trace },
    error: { main: COLORS.alert },
    warning: { main: COLORS.caution },
    info: { main: COLORS.trace },
    success: { main: COLORS.signal },
    background: { default: COLORS.void, paper: COLORS.surface },
    text: { primary: COLORS.text, secondary: COLORS.textDim, disabled: COLORS.textGhost },
    divider: COLORS.rule,
  },
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: display,
    h1: { fontWeight: 700, letterSpacing: "0.02em" },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700, letterSpacing: "0.01em" },
    h6: { fontWeight: 700, letterSpacing: "0.02em" },
    button: { textTransform: "none", fontWeight: 600, letterSpacing: "0.04em" },
    overline: {
      fontFamily: mono,
      letterSpacing: "0.14em",
      fontWeight: 500,
      fontSize: 11,
    },
    caption: { fontFamily: mono, letterSpacing: "0.04em" },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        "html, body, #__next": { height: "100%" },
        body: {
          backgroundColor: COLORS.void,
          backgroundImage:
            "radial-gradient(ellipse at 50% -20%, rgba(0,229,160,0.05), transparent 55%)",
        },
        "::selection": { background: "rgba(0,229,160,0.22)", color: "#fff" },
        "*::-webkit-scrollbar": { width: 8, height: 8 },
        "*::-webkit-scrollbar-thumb": { background: COLORS.rule, borderRadius: 8 },
        "*::-webkit-scrollbar-track": { background: "transparent" },
        ".tnum": { fontVariantNumeric: "tabular-nums", fontFeatureSettings: '"tnum"' },
        ".mono": { fontFamily: mono },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none" },
        outlined: { borderColor: COLORS.rule },
      },
    },
    MuiCard: {
      defaultProps: { variant: "outlined" },
      styleOverrides: {
        root: {
          backgroundColor: COLORS.surface,
          borderColor: COLORS.rule,
          backgroundImage: "none",
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 4, fontFamily: mono, letterSpacing: "0.06em" },
        label: { fontWeight: 600 },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 4 } },
    },
    MuiLinearProgress: {
      styleOverrides: { root: { borderRadius: 2, backgroundColor: COLORS.surfaceHi } },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { fontFamily: mono, fontSize: 11, backgroundColor: COLORS.surfaceHi, border: `1px solid ${COLORS.rule}` },
      },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: "transparent" },
      styleOverrides: {
        root: {
          backgroundColor: "rgba(11,16,28,0.72)",
          backdropFilter: "blur(8px)",
          borderBottom: `1px solid ${COLORS.rule}`,
        },
      },
    },
  },
});

export { theme, COLORS, mono, display };
export default theme;
