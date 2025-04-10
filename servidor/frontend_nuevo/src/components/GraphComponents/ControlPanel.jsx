// PanelDeControl.js
import React from "react";
import { FormGroup, FormControlLabel, Switch, Box } from "@mui/material";

const PanelDeControl = ({ switches, setSwitches }) => {
  const handleChange = (event) => {
    setSwitches({
      ...switches,
      [event.target.name]: event.target.checked,
    });
  };

  return (
    <Box sx={{ p: 2 }}>
      <FormGroup>
        <FormControlLabel
          control={
            <Switch
              checked={switches.ajustar}
              onChange={handleChange}
              name="ajustar"
            />
          }
          label="Ajustar"
        />
        <FormControlLabel
          control={
            <Switch
              checked={switches.signo}
              onChange={handleChange}
              name="signo"
            />
          }
          label="12hs/1hs"
        />
        <FormControlLabel
          control={
            <Switch
              checked={switches.descargas}
              onChange={handleChange}
              name="descargas"
            />
          }
          label="Descargas (Inactivo)"
        />
      </FormGroup>
    </Box>
  );
};

export default PanelDeControl;
