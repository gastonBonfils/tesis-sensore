import React from "react";
import { Box, FormControlLabel, Switch } from "@mui/material";
import SliderTTTB from "../GraphComponents/ConfigComponents/SlidersEscalas";

const ConfigEntreFechas = ({
  usarAjuste,
  setUsarAjuste,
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
      <FormControlLabel
        control={
          <Switch
            checked={usarAjuste}
            onChange={(e) => setUsarAjuste(e.target.checked)}
          />
        }
        label="¿Ajustar?"
      />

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
  );
};

export default ConfigEntreFechas;
