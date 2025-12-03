// SelectorFechas.js
import React, { useState } from "react";
import { Box, Button, TextField, Stack, Divider } from "@mui/material";
import { Checkbox, FormControlLabel } from "@mui/material";

import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";

import dayjs from "dayjs";

import axios from "axios";
import { API_DESCARGAR_DATOS } from "../../utils/ApiTypes";

const SelectorFechas = ({
  onBuscar,
  usarAjusteActual,
  setUsarAjusteActual,
}) => {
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

  const handleDescargarDatos = async () => {
    try {
      const formato = "YYYY-MM-DD HH:mm:ss";
      const desdeStr = fechaInicio.format(formato);
      const hastaStr = fechaFin.format(formato);

      const res = await axios.get(API_DESCARGAR_DATOS, {
        params: {
          molino: sensorId,
          fecha_inicio: desdeStr,
          fecha_fin: hastaStr,
        },
        responseType: "blob", // 👈 importante para recibir el archivo
      });

      // 👇 Extraer filename del header Content-Disposition
      let filename = `mediciones ${desdeStr} a ${hastaStr}.txt`;
      const disposition = res.headers["content-disposition"];
      if (disposition) {
        const match = disposition.match(/filename="?([^"]+)"?/);
        if (match && match[1]) {
          filename = match[1];
        }
      }

      // Crear URL temporal y disparar descarga
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error en la request:", error);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box display="flex" flexDirection="column" gap={2}>
        <TextField
          label="ID"
          type="number"
          value={sensorId}
          onChange={(e) => setSensorId(e.target.value)}
        />

        <Stack direction="row" spacing={1}>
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
        </Stack>
        <Button
          variant="contained"
          onClick={handleClick}
          disabled={
            fechaInicio === null || fechaFin === null || sensorId === ""
          }
        >
          Buscar
        </Button>

        <Button
          variant="contained"
          onClick={handleDescargarDatos}
          disabled={
            fechaInicio === null || fechaFin === null || sensorId === ""
          }
        >
          Descargar datos
        </Button>
        {/* <FormControlLabel
          control={
            <Checkbox
              checked={usarAjusteActual}
              onChange={(e) => setUsarAjusteActual(e.target.checked)}
            />
          }
          label="Usar Ajuste actual"
        /> */}
      </Box>
    </LocalizationProvider>
  );
};

export default SelectorFechas;
