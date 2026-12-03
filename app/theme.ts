import { createTheme } from "@mui/material/styles";

// One place for the brand colour. Buttons, selected toggles and spinners read it from here
// instead of each component repeating the hex values.
export const theme = createTheme({
  palette: {
    primary: { main: "#2563EB", dark: "#1e40af" },
  },
  typography: {
    // Buttons and tabs keep their natural capitalisation
    button: { textTransform: "none" },
  },
  components: {
    MuiToggleButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          "&.Mui-selected": {
            backgroundColor: theme.palette.primary.main,
            color: theme.palette.primary.contrastText,
          },
          "&.Mui-selected:hover": {
            backgroundColor: theme.palette.primary.dark,
          },
        }),
      },
    },
  },
});
