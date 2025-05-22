import { Outlet } from "react-router-dom";
import TopBar from "./TopBar"; // Componente con AppBar y Drawer
import { Toolbar, Box } from "@mui/material";

const Layout = () => {
  return (
    <Box sx={{ display: "flex" }}>
      <TopBar /> {/* Contiene AppBar  */}
      
      <Box component="main" sx={{ flexGrow: 1, p: 2 }}>
        {/* Hace espacio por la AppBar */}
            <Toolbar 
            sx={{
             
              minHeight: "25px !important", // esto es el espacio que se deja
              // entre la barra y la pag. Los misterios de js y el css 
              
            }}></Toolbar>
      
        <Outlet />
      </Box>
    </Box>
  );
};

export default Layout;
