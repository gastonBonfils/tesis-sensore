import { useState, useEffect } from "react";
import { Box, Slider, Typography, TextField } from "@mui/material";
import Semaforo from "../components/SemaforoComponents/BarraSemaforo";
import { COLOR_BUENO, COLOR_TORMENTA } from "../utils/Colores";
import useSensorDatosStore from "../api/apiStore";
import { useParams } from "react-router-dom";

const StoreTest = () => {
  const { sensorId } = useParams();
  const [selectedHours, setSelectedHours] = useState(1); // control del input

  const {
    dataGrafico,
    isLoading,
    fetchInitialData,
    startPolling,
    stopPolling,
  } = useSensorDatosStore();

  useEffect(() => {
    if (sensorId) {
      fetchInitialData(sensorId, selectedHours);
      startPolling(sensorId);
    }

    return () => {
      stopPolling();
    };
  }, [sensorId, selectedHours]); // agregamos selectedHours como dependencia

  const handleHourChange = (e) => {
    const value = Number(e.target.value);
    if (!isNaN(value) && value >= 1 && value <= 24) {
      setSelectedHours(value);
    }
  };

  const dataFechas = dataGrafico.listaFechas;
  const dataTormenta = dataGrafico.listaTiempoTormenta;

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
        height: "100%",
        width: "100%",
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
        <TextField
          label="Horas a consultar"
          type="number"
          value={selectedHours}
          onChange={handleHourChange}
          // inputProps={{ min: 1, max: 24 }}
        />

        <Box>
          <Typography gutterBottom>Tiempo Tormenta</Typography>
          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            {dataFechas &&
              dataFechas.slice(-5).map((fecha, idx) => (
                <Typography key={idx} variant="body2">
                  {fecha}
                </Typography>
              ))}
          </Box>
          <Box
            sx={{
              display: "flex",
              gap: 2,
              alignItems: "center",
              border: "2px solid  ",
            }}
          >
            {dataTormenta &&
              dataTormenta.slice(-5).map((tort, idx) => (
                <Typography key={idx} variant="body2">
                  {tort[1]}
                </Typography>
              ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default StoreTest;
