import React from "react";
import { Box, Divider, FormControlLabel, Switch } from "@mui/material";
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
  usarPolling,
  setUsarPolling,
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
      <Divider />
      {/* <FormControlLabel
        control={
          <Switch
            checked={usarPolling}
            onChange={(e) => setUsarPolling(e.target.checked)}
          />
        }
        label="Datos a tiempo real"
      /> */}
      <Divider />

      <SliderTTTB
        minTT={minTT}
        maxTT={maxTT}
        setMinTT={setMinTT}
        setMaxTT={setMaxTT}
        minTB={minTB}
        maxTB={maxTB}
        setMinTB={setMinTB}
        setMaxTB={setMaxTB}
        usarAjuste={usarAjuste}
      />
    </Box>
  );
};

export default ConfigEntreFechas;
