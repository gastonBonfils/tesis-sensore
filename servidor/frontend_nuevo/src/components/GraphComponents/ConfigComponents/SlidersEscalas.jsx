import { Slider, Box, Typography } from "@mui/material";
import { COLOR_TORMENTA, COLOR_BUENO } from "../../../utils/Colores";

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
}) => {
  return (
    <Box>
      <Typography align="center">Tiempo Tormenta</Typography>
      <Slider
        value={[minTT, maxTT]}
        onChange={(e, newVal) => {
          setMinTT(newVal[0]);
          setMaxTT(newVal[1]);
        }}
        min={-30000}
        max={30000}
        step={5000}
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
        min={-3000}
        max={3000}
        step={500}
        marks
        valueLabelDisplay="auto"
        sx={{
          color: COLOR_BUENO,
        }}
      />
    </Box>
  );
};

export default SliderTTTB;
