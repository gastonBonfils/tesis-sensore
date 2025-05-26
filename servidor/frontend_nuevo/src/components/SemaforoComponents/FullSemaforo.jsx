import { useNavigate } from "react-router-dom";

import { Box, Stack, Typography, Tooltip } from "@mui/material";

import BarraSemaforo from "./BarraSemaforo";

const funcionPorcentaje = (tiempo_bueno, tiempo_tormenta) => {
  // Lógica de cálculo de porcentaje (puede cambiar según lo que definas)
  // Por ahora devuelve un número entre 0 y 100

  // Ejemplo de fórmula temporal: porcentaje arbitrario
  const total = tiempo_bueno + tiempo_tormenta;

  // Normalizamos a 0–100 (esto es arbitrario, podés cambiarlo)
  const porcentaje = Math.max(
    0,
    Math.min(100, ((total + 33000) / 66000) * 100)
  );

  return porcentaje;
};

const FullSemaforo = ({ id, tiempo_bueno, tiempo_tormenta }) => {
  /**
   * Este componente es el semaforo completo. Es decir, la barra del semaforo
   * los labels, tooltips y el click para navegar a la pagina del molino.
   * Es parte de GrupoSemaforos.jsx.
   *
   */
  const navigate = useNavigate();
  const porcentaje = funcionPorcentaje(tiempo_bueno, tiempo_tormenta);

  const clickSemaforo = () => {
    console.log("Semáforo con ID:", id, "fue clickeado");
    navigate(`/sensor/${id}`);
  };

  return (
    <Tooltip
      title={
        <>
          {`Tiempo Tormenta: ${tiempo_tormenta}`} <br />
          {`Tiempo bueno: ${tiempo_bueno}`} <br />
        </>
      }
      arrow
    >
      <Box
        onClick={clickSemaforo}
        sx={{
          cursor: "pointer",
          height: "70%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          "&:hover": {
            opacity: 0.9,
          },
        }}
      >
        <BarraSemaforo porcentaje={porcentaje} />
        <Typography variant="body2">{id}</Typography>
      </Box>
    </Tooltip>
  );
};

export default FullSemaforo;
