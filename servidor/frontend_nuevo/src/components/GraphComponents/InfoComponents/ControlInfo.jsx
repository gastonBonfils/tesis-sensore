import { useEffect, useState } from "react";
import axios from "axios";

import { Box, Typography } from "@mui/material";

import DatoCaja from "../../StyleComponentes/DatoCaja";
import { API_CONTROl } from "../../../utils/ApiTypes";

/** ControlInfo.jsx
 * Esto sería el bichito que muestra la información de control
 * Al momento de escribir esto (penultimo dia de mayo 2025) solo muestra
 * hora de arranque.
 * La logica de los errores es algo a trabajar mejor en el futuro
 * Por lo que por ahora queda simplon
 */

const ControlInfo = ({ sensorId }) => {
  const API_CONTROl_ID = `${API_CONTROl}/${sensorId}`;

  const [horaArranque, setHoraArranque] = useState(null);
  const [ultimoDato, setUltimoDato] = useState(null);

  useEffect(() => {
    const fetchDatos = async () => {
      try {
        console.log(`Polling CONTROL para MOLINO 6...`);
        const response = await axios.get(API_CONTROl_ID, {});

        const nuevosDatos = response.data;
        console.log("Datos de CONTROL recibidos", nuevosDatos);

        setHoraArranque(nuevosDatos.hora_arranque);
        setUltimoDato(nuevosDatos.ultima_fecha_recibida);
      } catch (error) {
        console.error("Error en el polling:", error);
        // setErrorRequest(true);
      }
    };

    // Llamamos a la función inmediatamente al montar
    fetchDatos();

    // Luego hacemos polling cada 30 segundos
    const interval = setInterval(fetchDatos, 30000);

    return () => clearInterval(interval); // Limpiamos el intervalo al desmontar
  }, [sensorId]);

  // usar Visible para hacer un return en el polling
  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Typography fontWeight="bold" variant="h6">
          Hora de arranque
        </Typography>
        <DatoCaja valor={horaArranque ? horaArranque : "Apagado "} />
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Typography fontWeight="bold" variant="h6">
          {/* Alertas y controles.... */}
        </Typography>
      </Box>
    </Box>
  );
};

export default ControlInfo;
