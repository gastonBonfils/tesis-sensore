// src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { ThemeProvider, CssBaseline } from "@mui/material";
import theme from "./Theme.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  // <React.StrictMode>
  //   <App />
  // </React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline /> {/* Resetea estilos base del navegador */}
      <App />
    </ThemeProvider>
);
