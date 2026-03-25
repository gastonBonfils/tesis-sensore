import { useState } from "react";
import { Box, Slider, Typography, TextField } from "@mui/material";
import Semaforo from "../components/SemaforoComponents/BarraSemaforo";
import { COLOR_BUENO, COLOR_TORMENTA } from "../utils/Colores";

const funcionPorcentaje = (tiempo_bueno, tiempo_tormenta) => {
  /** Lógica de calculo de porcentaje para los semaforos
   * Lo correcto es que
   * Verde llega hasta saturar tiempo bueno (tiempo_bueno = 3000)
   * El resto sube hasta saturar tiempo_tormenta (tiempo_tormenta = 30000)
   */

  const tiempoBuenoSaturacion = 2500;
  const tiempoTormentaSaturacion = 20000;

  // es maximo el 33%
  const porcentajeTBueno = Math.min(
    (Math.abs(tiempo_bueno) / tiempoBuenoSaturacion) * 33,
    33,
  );

  // es maximo el 67%
  const porcentajeTTormenta = Math.min(
    (Math.abs(tiempo_tormenta) / tiempoTormentaSaturacion) * 67,
    67,
  );

  const porcentajeTotal = porcentajeTBueno + porcentajeTTormenta;

  console.log("Porcentaje calculado:", porcentajeTotal);
  return porcentajeTotal;
};
const SemaforoTest = () => {
  const [tiempoBueno, setTiempoBueno] = useState(0);
  const [tiempoTormenta, setTiempoTormenta] = useState(0);

  const porcentaje = funcionPorcentaje(tiempoBueno, tiempoTormenta);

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
