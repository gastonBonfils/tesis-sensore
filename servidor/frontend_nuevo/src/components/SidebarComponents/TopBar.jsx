import Box from "@mui/material/Box";

import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import CssBaseline from "@mui/material/CssBaseline";
import useScrollTrigger from "@mui/material/useScrollTrigger";
import Slide from "@mui/material/Slide";
import { IconButton } from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import Fab from "@mui/material/Fab";

import { Menu, MenuItem } from "@mui/material";

import { useNavigate } from "react-router-dom";
import { useTheme, useMediaQuery } from "@mui/material";

import logoLRSR from "../../assets/logoLRSR.png";
import logoLRSR_grande from "../../assets/logoLRSR_grande.png";
import { useState } from "react";

import { ListItemIcon, ListItemText } from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import SettingsIcon from "@mui/icons-material/Settings";
/** Este bicho entero es la barra de arriba
 * En un principio era parte de Layout y lo pasabas despues por el app.jsx
 * el tema que se hizo un re quilombo de doble scroll y cosas raras
 * asi que el componete este se fue a SuperCaja que rodea a toda view grande
 * Es la mejor solucion? No creo
 * Es la funciona? Si
 *
 * Barra es... una barra
 * y abajo comentado esta un FAB que usaba por si era mobile pero era feo
 */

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
          <MenuItem onClick={() => handleNavigate("/")}>
            <ListItemIcon>
              <HomeIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Dashboard</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleNavigate("/fechas")}>
            <ListItemIcon>
              <CalendarMonthIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Datos Viejos</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleNavigate("/calibracion")}>
            <ListItemIcon>
              <SettingsIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Calibraci'on</ListItemText>
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}
function Barra() {
  const theme = useTheme();

  const navigate = useNavigate();
  return (
    <AppBar position="static" sx={{ width: "100%", bgcolor: "primary.main" }}>
      <Toolbar
        sx={{
          display: "flex",
          justifyContent: "space-between",
          // ...theme.mixins.toolbar, // ✅ Aplica todo lo que define el mixin
        }}
      >
        <IconButton
          size="large"
          edge="start"
          color="inherit"
          aria-label="home"
          sx={{ mr: 2 }}
          onClick={() => navigate("/")}
        >
          <Box
            component="img"
            src={logoLRSR}
            alt="Home"
            sx={{ width: 30, height: 24 }} // Ajustá el tamaño del ícono
          />
        </IconButton>

        {/* Puedes agregar otra imagen al lado derecho si querés */}
        <img src={logoLRSR_grande} alt="logo_grande" style={{ height: 40 }} />
      </Toolbar>
    </AppBar>
  );
}

// function BotonFlotante() {
//   const navigate = useNavigate();
//   return (
//     <Fab
//       color="primary"
//       size="small"
//       onClick={() => navigate("/")}
//       sx={{
//         position: "fixed",
//         top: 10,
//         left: 10,
//         zIndex: 1500,
//       }}
//     >
//       <HomeIcon />
//     </Fab>
//   );
// }

// function HideOnScroll(props) {
//   const { children, window } = props;
//   // Note that you normally won't need to set the window ref as useScrollTrigger
//   // will default to window.
//   // This is only being set here because the demo is in an iframe.
//   const trigger = useScrollTrigger({
//     target: window ? window() : undefined,
//     threshold: 10,
//   });

//   return (
//     <Slide
//       appear={false}
//       direction="down"
//       in={!trigger}
//       timeout={300} // 👈 controlás la duración (ms)
//     >
//       <div>{children}</div>
//     </Slide>
//   );
// }

export default function TopBar(props) {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("lg")); // lg y más grande

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      {/* <HideOnScroll {...props}> */}
      {/* {isDesktop ? (<Barra/>): (<BotonFlotante/>)} */}
      {/* </HideOnScroll> */}
      <Navbar />
    </Box>
  );
}
