import { useState, useEffect } from "react";
import { Box, Slider, Typography, TextField } from "@mui/material";

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";

import Semaforo from "../components/SemaforoComponents/BarraSemaforo";
import { COLOR_BUENO, COLOR_TORMENTA } from "../utils/Colores";
import useSensorDatosStore from "../api/apiStore";
import { useParams } from "react-router-dom";

const dataVaciaComponent = (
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
    <Typography variant="h6">No hay datos disponibles.</Typography>
  </Box>
);

const isLoadingComponent = (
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

const StoreTest = () => {
  // const { sensorId } = useParams();
  const selectedHours = 0.01;
  const [sensorId, setSensorId] = useState(1);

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
      startPolling(sensorId, 1000);
    }

    return () => {
      stopPolling();
    };
  }, [sensorId, selectedHours]); // agregamos selectedHours como dependencia

  const dataFechas = dataGrafico.listaFechas;
  const dataTormenta = dataGrafico.listaTiempoTormenta;
  const dataTiempoBueno = dataGrafico.listaTiempoBueno;

  console.log(dataTormenta);

  const filas = dataFechas?.slice(-5).map((fecha, idx) => {
    const indexReal = dataFechas.length - 5 + idx;

    return {
      fecha,
      tormenta: dataTormenta[indexReal]?.[1], // solo el dato
      bueno: dataTiempoBueno[indexReal]?.[1], // solo el dato
    };
  });

  const dataVacia =
    !dataFechas ||
    dataFechas.length === 0 ||
    !dataTormenta ||
    dataTormenta.length === 0 ||
    !dataTiempoBueno ||
    dataTiempoBueno.length === 0;

  return (
    <Box>
      <TextField
        label="ID"
        type="number"
        value={sensorId}
        onChange={(e) => setSensorId(e.target.value)}
      />

      {/* --- LOADING --- */}
      {isLoading && <Box sx={{ mt: 2 }}>{isLoadingComponent}</Box>}

      {/* --- DATA VACÍA --- */}
      {!isLoading && dataVacia && (
        <Box sx={{ mt: 2, p: 2, textAlign: "center", color: "gray" }}>
          No hay datos para mostrar
        </Box>
      )}

      {/* --- TABLA --- */}
      {!isLoading && !dataVacia && (
        <TableContainer component={Paper} sx={{ mt: 2 }}>
          <Table
            size="small"
            sx={{
              "& td, & th": { py: 0.5, px: 1 }, // columnas más compactas
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell>Fecha</TableCell>
                <TableCell>Tiempo Tormenta</TableCell>
                <TableCell>Tiempo Bueno</TableCell>
                {/* <TableCell> Temperatura </TableCell> */}
              </TableRow>
            </TableHead>

            <TableBody>
              {filas?.map((row, i) => (
                <TableRow key={i}>
                  <TableCell>{row.fecha}</TableCell>

                  <TableCell sx={{ color: COLOR_TORMENTA, fontWeight: 600 }}>
                    {row.tormenta}
                  </TableCell>

                  <TableCell sx={{ color: COLOR_BUENO, fontWeight: 600 }}>
                    {row.bueno}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default StoreTest;
