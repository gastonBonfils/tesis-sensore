import { useEffect, useState } from "react";
import axios from "axios";

import { Box, Typography, Tooltip } from "@mui/material";

import PaperBox from "../../StyleComponentes/PaperBox";
import { API_ENDPOINT_ULTIMAS_N } from "../../../utils/ApiTypes";

const DatoCaja = ({ valor }) => (
  <Box
    px={2}
    py={1}
    bgcolor="background.paper"
    borderRadius={1}
    boxShadow={3}
    minWidth={60}
    textAlign="center"
  >
    <Typography fontWeight="bold">{valor}</Typography>
  </Box>
);

const TempRpm = ({ visible, sensorId }) => {
  if (!visible) {
    // Esto es para el caso que estemos en celular
    // Hacer esto evita el polling y el renderizado
    return null;
  }

  const API_N_ID = `${API_ENDPOINT_ULTIMAS_N}/${sensorId}`;
  const [tempList, setTempList] = useState([]);
  const [rpmList, setRpmList] = useState([]);

  useEffect(() => {
    // Arrancamos el polling
    const interval = setInterval(async () => {
      try {
        console.log(`Polling TEMP_RPM para MOLINO 6... `);
        const response = await axios.get(API_N_ID, {
          params: {
            n: 5,
          },
        });

        const nuevosDatos = response.data;
        // console.log("Datos de TEMP Y RPM recibidos", nuevosDatos);

        // hacemos un map para obtener los valores de temp y rpm
        const temp = nuevosDatos.map((dato) => dato.temp_interna);
        const rpm = nuevosDatos.map((dato) => dato.rpm);

        console.log("Temp:", temp);
        console.log("RPM:", rpm);

        // Actualizamos los estados
        setTempList(temp);
        setRpmList(rpm);
      } catch (error) {
        console.error("Error en el polling:", error);
        // setErrorRequest(true);
      }
    }, 15000); // Polling cada 15 segundos

    return () => clearInterval(interval); // Limpiamos el intervalo al desmontar el componente
  }, [sensorId]);
  return (
    <PaperBox>
      <Box sx={{ flexGrow: 1 }}>
        {/* Bicho temperatura */}
        <Typography variant="h6" fontWeight="bold" align="center" gutterBottom>
          Temperatura
        </Typography>
        {/* Tooltip permite que si le pasemos la manito nos tira toda la lista */}
        <Tooltip title={tempList.join(", ")} arrow>
          <Box mb={3}>
            <DatoCaja valor={tempList[tempList.length - 1]} />
          </Box>
        </Tooltip>

        {/* Bicho RPM */}
        <Typography variant="h6" fontWeight="bold" align="center" gutterBottom>
          RPM
        </Typography>
        <Tooltip title={rpmList.join(", ")} arrow>
          <Box>
            <DatoCaja valor={rpmList[rpmList.length - 1]} />
          </Box>
        </Tooltip>
      </Box>
    </PaperBox>
  );
};

export default TempRpm;
