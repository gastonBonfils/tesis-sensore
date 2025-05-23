// theme.js o theme.ts
import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  // Podés personalizar cosas acá si querés
//   palette: {
//     primary: {
//       main: "#1976d2",
//     },
//     secondary: {
//       main: "#dc004e",
//     },
//   },
  // Ejemplo: cambiar el tamaño de AppBar y mixin asociado
  mixins: {
    toolbar: {
      minHeight: 40, // escritorio
      '@media (max-width:600px)': {
        minHeight: 20, // móvil
      },
    },
  },
});

export default theme;
