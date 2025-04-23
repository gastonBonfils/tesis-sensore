import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar"; // Asume que creaste este componente
import { Toolbar } from "@mui/material";

const Layout = () => {
  return (
    <div style={{ display: "flex" }}>
      <Sidebar /> {/* Barra lateral fija */}
      <div style={{ flex: 1, padding: "20px" }}>
        <Toolbar /> {/* Esto automáticamente respeta la altura de la AppBar */}
        <Outlet /> {/* Aquí se renderizan las páginas */}
      </div>
    </div>
  );
};

export default Layout;
