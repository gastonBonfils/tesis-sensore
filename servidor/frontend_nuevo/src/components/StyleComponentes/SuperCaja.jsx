import { Box, useTheme } from "@mui/material";
import TopBar from "../SidebarComponents/TopBar";

/**SuperCaja es un bicho que envuelve a todas las views princiales
 * Lo que tiene de espacial es el fondo y la TopBar
 * La logica esa rara que tiene la hizo chatgpt que es para que el fondo
 * este bien cuando cambias a modo celu
 */

const SuperCaja = ({ children, background }) => {
  const theme = useTheme();
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        position: "relative",
        background: background || theme.palette.background.default, // Usa el prop o el theme por defecto
        "&::before": {
          content: '""',
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: background || theme.palette.background.default, // Mismo color aquí
          zIndex: -1,
        },
      }}
    >
      <TopBar />
      {children}
    </Box>
  );
};

export default SuperCaja;
