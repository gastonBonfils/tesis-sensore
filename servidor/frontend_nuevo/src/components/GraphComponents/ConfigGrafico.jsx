import BotonesHoras from "./ConfigComponents/BotonesHoras";
import SliderTTTB from "./ConfigComponents/SlidersEscalas";
import { Box, Paper } from "@mui/material";

const ConfigGrafico = ({
  // botones
  selected,
  onChange,
  onReady,
  // sliders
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
    <Box display="flex" width="100%" mt={2}>
      <Box
        width="30%"
        p={3}
        borderRadius={2}
        boxShadow={3}
        bgcolor="background.paper"
        alignItems="center"
        justifyContent="center"
      >
        <Box display="flex" justifyContent="center" width="100%" mb={2}>
          <BotonesHoras
            selected={selected}
            onChange={onChange}
            onReady={onReady}
          />
        </Box>

        <SliderTTTB
          minTT={minTT}
          maxTT={maxTT}
          setMinTT={setMinTT}
          setMaxTT={setMaxTT}
          minTB={minTB}
          maxTB={maxTB}
          setMinTB={setMinTB}
          setMaxTB={setMaxTB}
        />
      </Box>
    </Box>
  );
};

export default ConfigGrafico;
