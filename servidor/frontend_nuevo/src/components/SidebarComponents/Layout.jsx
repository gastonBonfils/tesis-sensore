import { Outlet } from "react-router-dom";
import TopBar from "./TopBar"; // Componente con AppBar y Drawer
import { Toolbar, Box } from "@mui/material";
import { useTheme, useMediaQuery } from "@mui/material";


const Layout = () => {


  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("lg")); // lg y más grande

  // Cambiamos el espacio que ocupa la "barra inivisble" segun si tamos en celu
  // o no
  const espacio = isDesktop ? "40px !important" : "0px !important"

 
  return (
    <Box sx={{ display: "flex" }}>
      <TopBar /> {/* Contiene AppBar  */}
      
      <Box component="main" sx={{ flexGrow: 1, padding:0 }}>
        {/* Hace espacio por la AppBar */}
            <Toolbar 
            sx={{
              minHeight: espacio, // esto es el espacio que se deja
              // entre la barra y la pag. Los misterios de js y el css 
            }}></Toolbar>
      
        <Outlet />
      </Box>
    </Box>
  );
};

export default Layout;
