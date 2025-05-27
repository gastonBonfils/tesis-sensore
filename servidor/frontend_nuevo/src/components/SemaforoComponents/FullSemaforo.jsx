import { useNavigate } from "react-router-dom";

import { Box, Stack, Typography, Tooltip } from "@mui/material";

import BarraSemaforo from "./BarraSemaforo";

const funcionPorcentaje = (tiempo_bueno, tiempo_tormenta) => {
  // Lógica de cálculo de porcentaje (puede cambiar según lo que definas)
  // Por ahora devuelve un número entre 0 y 100

  // Ejemplo de fórmula temporal: porcentaje arbitrario
  // const total = tiempo_bueno + tiempo_tormenta;

  // Normalizamos a 0–100 (esto es arbitrario, podés cambiarlo)
  // const porcentaje = Math.max(
  //   0,
  //   Math.min(100, ((total + 33000) / 66000) * 100)
  // );

  const porcentaje = (Math.abs(tiempo_tormenta) / 30000) * 100;

  return porcentaje;
};

const FullSemaforo = ({
  id,
  tiempo_bueno,
  tiempo_tormenta,
  temperatura,
  rpm,
  hora_arranque,
  ultimo_dato,
}) => {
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
        hora_arranque === null ? (
          <>
            {`Molino apagado`} <br />
            {`Último dato: ${ultimo_dato}`} <br />
          </>
        ) : (
          <>
            {`Tiempo Tormenta: ${tiempo_tormenta}`} <br />
            {`Tiempo bueno: ${tiempo_bueno}`} <br />
            {`Temperatura interna: ${temperatura}`} <br />
            {`RPM: ${rpm}`} <br />
            {`Hora de arranque: ${hora_arranque}`} <br />
          </>
        )
      }
      arrow
    >
      <Box
        onClick={clickSemaforo}
        sx={{
          filter: hora_arranque === null ? "grayscale(100%)" : "none",
          cursor: "pointer",
          height: "80%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          "&:hover": {
            opacity: 0.9,
          },
        }}
      >
        <BarraSemaforo porcentaje={hora_arranque === null ? 0 : porcentaje} />
        <Typography variant="body2">{id}</Typography>
      </Box>
    </Tooltip>
  );
};

export default FullSemaforo;
