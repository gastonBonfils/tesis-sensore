import { useEffect, useState } from "react";
import { Paper } from "@mui/material";
import PaperBox from "../../StyleComponentes/PaperBox";
import axios from "axios";

import { Box, Typography, Grid } from "@mui/material";

import { API_ENDPOINT_MAXMIN } from "../../../utils/ApiTypes";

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

const DatosMinMax = ({ label, maxVal, minVal }) => (
  <Box mb={2}>
    <Typography align="center" fontWeight="bold" gutterBottom>
      {label}
    </Typography>
    <Grid container alignItems="center" justifyContent="center" spacing={2}>
      <Grid item>
        <Typography fontWeight="bold">Max</Typography>
      </Grid>
      <Grid item>
        <DatoCaja valor={maxVal} />
      </Grid>
      <Grid item>
        <DatoCaja valor={minVal} />
      </Grid>
      <Grid item>
        <Typography fontWeight="bold">Min</Typography>
      </Grid>
    </Grid>
  </Box>
);

const IntervalInfo = ({ visible, sensorId }) => {
  if (!visible) {
    // Esto es para el caso que estemos en celular
    // Hacer esto evita el polling y el renderizado
    return null;
  }

  const API_MAXMIN_ID = `${API_ENDPOINT_MAXMIN}/${sensorId}`;

  const [minTb12, setMinTb12] = useState(null);
  const [maxTb12, setMaxTb12] = useState(null);
  const [minTb1, setMinTb1] = useState(null);
  const [maxTb1, setMaxTb1] = useState(null);
  const [minTb10, setMinTb10] = useState(null);
  const [maxTb10, setMaxTb10] = useState(null);

  useEffect(() => {
    const fetchDatos = async () => {
      try {
        console.log(`Haciendo polling de INTERVALO para MOLINO 6...`);
        const response = await axios.get(API_MAXMIN_ID, {});

        const nuevosDatos = response.data;
        console.log("Datos de INTERVALO recibidos", nuevosDatos);

        setMaxTb12(nuevosDatos.horas_12.max_tb);
        setMinTb12(nuevosDatos.horas_12.min_tb);
        setMaxTb1(nuevosDatos.hora_1.max_tb);
        setMinTb1(nuevosDatos.hora_1.min_tb);
        setMaxTb10(nuevosDatos.mins_10.max_tb);
        setMinTb10(nuevosDatos.mins_10.min_tb);
      } catch (error) {
        console.error("Error en el polling:", error);
        // setErrorRequest(true);
      }
    };

    // Ejecutamos inmediatamente al montar
    fetchDatos();

    // Luego hacemos polling cada 15 segundos
    const interval = setInterval(fetchDatos, 15000);

    return () => clearInterval(interval); // Limpiar al desmontar
  }, [sensorId]);

  return (
    <PaperBox>
      <Box>
        <DatosMinMax label="Últimos 10 min" maxVal={maxTb10} minVal={minTb10} />
        <DatosMinMax label="Última hora" maxVal={maxTb1} minVal={minTb1} />
        <DatosMinMax
          label="Últimas 12 horas"
          maxVal={maxTb12}
          minVal={minTb12}
        />
      </Box>
    </PaperBox>
  );
};

export default IntervalInfo;
