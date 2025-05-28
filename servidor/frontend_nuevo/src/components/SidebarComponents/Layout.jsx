import { Outlet } from "react-router-dom";
import TopBar from "./TopBar"; // Componente con AppBar y Drawer
import { Toolbar, Box } from "@mui/material";
import { useTheme, useMediaQuery } from "@mui/material";

const Layout = () => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("lg")); // lg y más grande

  // Cambiamos el espacio que ocupa la "barra inivisble" segun si tamos en celu
  // o no
  // const espacio = isDesktop ? "40px !important" : "0px !important"
  const espacio = "40px !important";

  return (
    <Box
      sx={{
        display: "flex",
        // flexDirection: "column-reverse",
        background: "linear-gradient(to bottom, #aaccff, #ddeeff)",
        paddingTop: "40px",
        height: "100%",
      }}
      //  background: "linear-gradient(to bottom, #aaccff, #ddeeff)",
    >
      <TopBar /> {/* Contiene AppBar  */}
      {/* <Box component="main" sx={{ flexGrow: 1, padding:2, height:"100%", width:"100%" }}> */}
      {/* Hace espacio por la AppBar */}
      {/* Este Toolbar hace el espacio que necesita la toolbar para no tapar
        lo principal. No se no se nose, es de esos misterios intrinsicos de js. 
        El ...theme.mixins.toolbar es una definicion de altura minima en themes. 
        Sirve como una constante global por asi decirlo */}
      {/* <Toolbar sx={{ ...theme.mixins.toolbar }}></Toolbar> */}
      <Outlet />
      {/* </Box> */}
    </Box>
  );
};

export default Layout;
