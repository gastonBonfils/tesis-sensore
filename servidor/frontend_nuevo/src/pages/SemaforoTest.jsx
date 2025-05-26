import { useState } from "react";
import { Box, Slider, Typography, TextField } from "@mui/material";
import Semaforo from "../components/SemaforoComponents/BarraSemaforo";
import { COLOR_BUENO, COLOR_TORMENTA } from "../utils/Colores";

const calcularPorcentajeSemaforo = (tiempoBueno, tiempoTormenta) => {
  // Lógica de cálculo de porcentaje (puede cambiar según lo que definas)
  // Por ahora devuelve un número entre 0 y 100

  // Ejemplo de fórmula temporal: porcentaje arbitrario
  const total = tiempoBueno + tiempoTormenta;

  // Normalizamos a 0–100 (esto es arbitrario, podés cambiarlo)
  const porcentaje = Math.max(
    0,
    Math.min(100, ((total + 33000) / 66000) * 100)
  );

  console.log("Porcentaje calculado = ", porcentaje);

  return porcentaje;
};

const SemaforoTest = () => {
  const [tiempoBueno, setTiempoBueno] = useState(0);
  const [tiempoTormenta, setTiempoTormenta] = useState(0);

  const porcentaje = calcularPorcentajeSemaforo(tiempoBueno, tiempoTormenta);

  const handleInputChange = (setter, min, max) => (e) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val)) {
      setter(Math.max(min, Math.min(max, val)));
    }
  };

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
      <Semaforo porcentaje={porcentaje} />

      <Box
        sx={{ width: 300, display: "flex", flexDirection: "column", gap: 4 }}
      >
        <Box>
          <Typography gutterBottom>Tiempo Bueno</Typography>
          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            <Slider
              value={tiempoBueno}
              min={-3000}
              max={3000}
              step={50}
              //   marks
              valueLabelDisplay="auto"
              onChange={(_, val) => setTiempoBueno(val)}
              sx={{ color: COLOR_BUENO, flex: 1 }}
            />
            <TextField
              type="number"
              value={tiempoBueno}
              onChange={handleInputChange(setTiempoBueno, -3000, 3000)}
              size="small"
              //   inputProps={{ min: -3000, max: 3000 }}
              sx={{ width: 100 }}
            />
          </Box>
        </Box>

        <Box>
          <Typography gutterBottom>Tiempo Tormenta</Typography>
          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            <Slider
              value={tiempoTormenta}
              min={-30000}
              max={30000}
              step={500}
              //   marks
              valueLabelDisplay="auto"
              onChange={(_, val) => setTiempoTormenta(val)}
              sx={{ color: COLOR_TORMENTA, flex: 1 }}
            />
            <TextField
              type="number"
              value={tiempoTormenta}
              onChange={handleInputChange(setTiempoTormenta, -30000, 30000)}
              size="small"
              //   inputProps={{ min: -30000, max: 30000 }}
              sx={{ width: 100 }}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default SemaforoTest;
