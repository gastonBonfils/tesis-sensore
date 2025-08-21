import { useState } from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Box,
  Menu,
  MenuItem,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useTheme, useMediaQuery } from "@mui/material";

import logoLRSR from "../../assets/logoLRSR.png";
import logoLRSR_grande from "../../assets/logoLRSR_grande.png";

function Navbar() {
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();

  const handleOpenMenu = (event) => {
    setAnchorEl(event.currentTarget); // guarda el botón como ancla
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleNavigate = (path) => {
    navigate(path);
    handleCloseMenu();
  };

  return (
    <AppBar position="static" sx={{ width: "100%", bgcolor: "primary.main" }}>
      <Toolbar
        sx={{
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <IconButton
          size="large"
          edge="start"
          color="inherit"
          aria-label="home"
          sx={{ mr: 2 }}
          onClick={handleOpenMenu} // ahora abre el menú
        >
          <Box
            component="img"
            src={logoLRSR}
            alt="Home"
            sx={{ width: 30, height: 24 }}
          />
        </IconButton>

        <img src={logoLRSR_grande} alt="logo_grande" style={{ height: 40 }} />

        {/* Menú de navegación */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleCloseMenu}
        >
          <MenuItem onClick={() => handleNavigate("/")}>Inicio</MenuItem>
          <MenuItem onClick={() => handleNavigate("/grafico")}>
            Gráfico
          </MenuItem>
          <MenuItem onClick={() => handleNavigate("/reportes")}>
            Reportes
          </MenuItem>
          <MenuItem onClick={() => handleNavigate("/ajustes")}>
            Ajustes
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}
