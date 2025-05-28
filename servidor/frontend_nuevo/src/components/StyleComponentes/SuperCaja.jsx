import { Box, useTheme } from "@mui/material";
import TopBar from "../SidebarComponents/TopBar";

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
