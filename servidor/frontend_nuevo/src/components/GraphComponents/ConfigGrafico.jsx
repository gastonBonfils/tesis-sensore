import BotonesHoras from "./ConfigComponents/BotonesHoras";
import SliderTTTB from "./ConfigComponents/SlidersEscalas";
import { Box, Paper } from "@mui/material";
import PaperBox from "../StyleComponentes/PaperBox";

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
    <PaperBox>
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
    </PaperBox>
  );
};

export default ConfigGrafico;
