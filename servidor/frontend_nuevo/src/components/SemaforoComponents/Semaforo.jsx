import { Box } from "@mui/material";

const Semaforo = ({ porcentajeVerde, porcentajeAmarillo, porcentajeRojo }) => {
  return (
    <Box
      sx={{
        width: 60,
        height: 300,
        border: "2px solid",
        borderColor: "grey.800",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        borderRadius: 1, // bordes redondeados
        boxShadow: 2,    // sombra como los Paper de MUI
        bgcolor: "grey.100", // fondo claro estilo MUI
        mt: 2,
      }}
    >
      {[
        { color: "#0f0", height: porcentajeVerde },
        { color: "#ff0", height: porcentajeAmarillo },
        { color: "#f00", height: porcentajeRojo },
      ].map(({ color, height }, idx) => (
        <Box
          key={idx}
          sx={{
            position: "relative",
            height: "33.33%",
            width: "100%",
            bgcolor: "#ccc", // fondo base del segmento
          }}
        >
          <Box
            sx={{
              position: "absolute",
              bottom: 0,
              width: "100%",
              height: `${height}%`,
              bgcolor: color,
            }}
          />
        </Box>
      ))}
    </Box>
  );
};


export default Semaforo;