import { Box } from "@mui/material";

const BarraSemaforo = ({ porcentaje }) => {
  /**
   * Este componente se compone solo de la barra del semaforo.
   * Toma el porcentaje (float de 0 a 100) y determina el porcentaje de
   * la barra (o sea 50% --> 100% verde, 50% amarillo y 0% rojo).
   * Este componente es parte de FullSemaforo.jsx
   */
  const porcentajePorTres = porcentaje * 3.0;
  let porcentajeVerde = 0;
  let porcentajeAmarillo = 0;
  let porcentajeRojo = 0;

  if (porcentajePorTres < 100.0) {
    porcentajeVerde = porcentajePorTres;
  } else if (100.0 <= porcentajePorTres && porcentajePorTres < 200.0) {
    porcentajeVerde = 100.0;
    porcentajeAmarillo = porcentajePorTres - 100.0;
  } else {
    porcentajeVerde = 100.0;
    porcentajeAmarillo = 100.0;
    porcentajeRojo = porcentajePorTres - 200.0;
  }

  return (
    <Box
      sx={{
        width: 30,
        height: "100%", // el bicho completo va a ocupar el 80%% del contenedor en donde esta
        border: "3px solid",
        borderColor: "black",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        borderRadius: 1, // bordes redondeados
        boxShadow: 2, // sombra como los Paper de MUI
        // bgcolor: "grey.800", // fondo claro estilo MUI
        mt: 0,
      }}
    >
      {/* Armamos la lista/dicionario de color, color de fondo y altura
      Luego a esto se le hace un mapeo. Los porcentajes debemos obternerlos
      en funcion de la prop porcentaje */}
      {[
        { color: "#ff4444", bgcolor: "#550000", height: porcentajeRojo },
        { color: "#ffff44", bgcolor: "#555500", height: porcentajeAmarillo },
        { color: "#33ff33", bgcolor: "#005500", height: porcentajeVerde },
      ].map(({ color, bgcolor, height }, idx) => (
        <Box
          key={idx}
          sx={{
            position: "relative",
            height: "33.33%",
            width: "100%",
            bgcolor: bgcolor, // fondo base del segmento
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

export default BarraSemaforo;
