// PanelDeControl.js
import React from "react";
import {
  FormGroup,
  FormControlLabel,
  Switch,
  Box,
  Button,
} from "@mui/material";

const PanelDeControl = ({ switches, setSwitches, onTimeRangeChange }) => {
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
      </FormGroup>
      {/* <Box sx={{ mt: 2 }}></Box> */}
      <Button
        variant="contained"
        color="primary"
        onClick={() => onTimeRangeChange(720)} // 12 horas
      >
        12 hs
      </Button>
      <Button
        variant="contained"
        color="secondary"
        onClick={() => onTimeRangeChange(60)} // 1 hora
        sx={{ ml: 1 }}
      >
        1 hs
      </Button>
      <Button
        variant="contained"
        color="success"
        onClick={() => onTimeRangeChange(10)} // 10 minutos
        sx={{ ml: 1 }}
      >
        10 mins
      </Button>
    </Box>
  );
};

export default PanelDeControl;
