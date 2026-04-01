import React from "react";
import { Box, Divider, FormControlLabel, Switch } from "@mui/material";
import SliderTTTB from "../GraphComponents/ConfigComponents/SlidersEscalas";

const ConfigEntreFechas = ({
  minTT,
  maxTT,
  setMinTT,
  setMaxTT,
  minTB,
  maxTB,
  setMinTB,
  setMaxTB,
  pisoDescargas,
  setPisoDescargas,
}) => {
  return (
    <Box>
      {/* <Divider /> */}
      <SliderTTTB
        minTT={minTT}
        maxTT={maxTT}
        setMinTT={setMinTT}
        setMaxTT={setMaxTT}
        minTB={minTB}
        maxTB={maxTB}
        setMinTB={setMinTB}
        setMaxTB={setMaxTB}
        // descargas
        pisoDescargas={pisoDescargas}
        setPisoDescargas={setPisoDescargas}
      />
    </Box>
  );
};

export default ConfigEntreFechas;
