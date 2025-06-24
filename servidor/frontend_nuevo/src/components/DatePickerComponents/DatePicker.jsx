// SelectorFechas.js
import React, { useState } from "react";
import { Box, Button, TextField } from "@mui/material";
// import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
// import { DateTimeRangePicker } from "@mui/x-date-pickers-pro/DateTimeRangePicker";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
// import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

const SelectorFechas = ({ onBuscar }) => {
  const [fechaInicio, setFechaInicio] = useState(dayjs());
  const [fechaFin, setFechaFin] = useState(dayjs());
  const [sensorId, setSensorId] = useState("");

  const handleClick = () => {
    if (!fechaInicio || !fechaFin || sensorId === "") {
      alert("Completá todas las entradas (fechas e ID)");
      return;
    }

    // Avisamos al componente padre
    onBuscar({
      desde: fechaInicio,
      hasta: fechaFin,
      id: sensorId,
    });
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box display="flex" flexDirection="column" gap={2} sx={{ maxWidth: 300 }}>
        <TextField
          label="ID"
          type="number"
          value={sensorId}
          onChange={(e) => setSensorId(e.target.value)}
        />

        <DateTimePicker
          label="Inicio"
          ampm={false}
          value={fechaInicio}
          onChange={(value) => setFechaInicio(value)}
        />
        <DateTimePicker
          label="Fin"
          ampm={false}
          value={fechaFin}
          onChange={(value) => setFechaFin(value)}
        />
        <Button variant="contained" onClick={handleClick}>
          Buscar
        </Button>
      </Box>
    </LocalizationProvider>
  );
};

export default SelectorFechas;
