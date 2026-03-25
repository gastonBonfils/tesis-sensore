import { useNavigate } from "react-router-dom";

import { Box, Stack, Typography, Tooltip } from "@mui/material";

import BarraSemaforo from "./BarraSemaforo";

const funcionPorcentaje = (tiempo_bueno, tiempo_tormenta) => {
  /** Lógica de calculo de porcentaje para los semaforos
   * Lo correcto es que
   * Verde llega hasta saturar tiempo bueno (tiempo_bueno = 3000)
   * El resto sube hasta saturar tiempo_tormenta (tiempo_tormenta = 30000)
   */

  const tiempoBuenoSaturacion = 2500;
  const tiempoTormentaSaturacion = 20000;

  // es maximo el 33%
  const porcentajeTBueno = Math.min(
    (Math.abs(tiempo_bueno) / tiempoBuenoSaturacion) * 33,
    33,
  );

  // es maximo el 67%
  const porcentajeTTormenta = Math.min(
    (Math.abs(tiempo_tormenta) / tiempoTormentaSaturacion) * 67,
    67,
  );

  const porcentajeTotal = porcentajeTBueno + porcentajeTTormenta;

  console.log("Porcentaje calculado:", porcentajeTotal);
  return porcentajeTotal;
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
