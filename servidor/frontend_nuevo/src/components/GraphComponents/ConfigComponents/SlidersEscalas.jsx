import { Slider, Box, Typography } from "@mui/material";
import {
  COLOR_TORMENTA,
  COLOR_BUENO,
  COLOR_DESCARGAS,
} from "../../../utils/Colores";

/**
 * Para detalle full ver ConfigGrafico.jsx
 */

const SliderTTTB = ({
  minTT,
  maxTT,
  setMinTT,
  setMaxTT,
  minTB,
  maxTB,
  setMinTB,
  setMaxTB,
  // descargas
  pisoDescargas,
  setPisoDescargas,
  usarAjuste = true,
}) => {
  const rangoTT = usarAjuste ? 40000 : 4000;
  const saltoTT = usarAjuste ? 5000 : 250;
  const saltoTB = usarAjuste ? 500 : 250;
  // tt: -100 y 0
  // tb: -1125 y 0
  return (
    <Box>
      <Typography align="center">Tiempo Tormenta</Typography>
      <Slider
        value={[minTT, maxTT]}
        onChange={(e, newVal) => {
          setMinTT(newVal[0]);
          setMaxTT(newVal[1]);
        }}
        min={-rangoTT}
        max={rangoTT}
        step={saltoTT}
        marks
        valueLabelDisplay="auto"
        sx={{
          color: COLOR_TORMENTA,
        }}
      />

      <Typography align="center">Tiempo bueno</Typography>
      <Slider
        value={[minTB, maxTB]}
        onChange={(e, newVal) => {
          setMinTB(newVal[0]);
          setMaxTB(newVal[1]);
        }}
        min={-4000}
        max={4000}
        step={saltoTB}
        marks
        valueLabelDisplay="auto"
        sx={{
          color: COLOR_BUENO,
        }}
      />
      <Typography align="center">Piso descargas</Typography>
      <Slider
        value={pisoDescargas}
        onChange={(e, newVal) => {
          setPisoDescargas(newVal);
          // setMaxTB(newVal[1]);
        }}
        // min={-1000}
        min={0}
        max={1000}
        step={50}
        marks
        valueLabelDisplay="auto"
        sx={{
          color: COLOR_DESCARGAS,
        }}
      />
    </Box>
  );
};

export default SliderTTTB;
