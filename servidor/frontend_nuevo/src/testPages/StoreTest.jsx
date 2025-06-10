import { useState, useEffect } from "react";
import { Box, Slider, Typography, TextField } from "@mui/material";
import Semaforo from "../components/SemaforoComponents/BarraSemaforo";
import { COLOR_BUENO, COLOR_TORMENTA } from "../utils/Colores";
import useSensorDatosStore from "../api/apiStore";

const StoreTest = () => {
  const sensorId = 9;
  const selectedHours = 1;
  const { dataGrafico, isLoading, fetchInitialData } = useSensorDatosStore();

  useEffect(() => {
    if (sensorId) {
      fetchInitialData(sensorId, selectedHours);
    }
    // return () => cleanup()
  }, [sensorId, fetchInitialData]);

  // const [dataFechas, setDataFechas]
  const dataFechas = dataGrafico.listaFechas;

  if (isLoading)
    return (
      <Box
        sx={{
          height: "50dvh",
          width: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "2px solid",
          p: 4,
        }}
      >
        <Typography variant="h6">Cargando...</Typography>
      </Box>
    );

  return (
    <Box
      sx={{
        height: "50dvh",
        width: "50%",
        border: "2px solid",
        display: "flex",
        gap: 4,
        alignItems: "center",
        p: 4,
      }}
    >
      <Box
        sx={{ width: 300, display: "flex", flexDirection: "column", gap: 4 }}
      >
        <h1> {dataFechas[-1]}</h1>
        <Box>
          <Typography gutterBottom>Tiempo Tormenta</Typography>
          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}></Box>
        </Box>
      </Box>
    </Box>
  );
};

export default StoreTest;
