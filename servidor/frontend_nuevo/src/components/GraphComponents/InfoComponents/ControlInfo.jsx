import { useEffect, useState } from "react";
import axios from "axios";

import { Box, Typography, Tooltip } from "@mui/material";

import PaperBox from "../../StyleComponentes/PaperBox";
import DatoCaja from "../../StyleComponentes/DatoCaja";
import { API_CONTROl } from "../../../utils/ApiTypes";
const ControlInfo = ({ visible, sensorId }) => {
  if (!visible) {
    // Esto es para el caso que estemos en celular
    // Hacer esto evita el polling y el renderizado
    return null;
  }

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
    <PaperBox>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Typography fontWeight="bold" variant="h6">
          Hora de arranque
        </Typography>
        <DatoCaja valor={horaArranque} />
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Typography fontWeight="bold" variant="h6">
          Alertas y controles....
        </Typography>
      </Box>
    </PaperBox>
  );
};

export default ControlInfo;
