import React from "react";
import { Button, ButtonGroup } from "@mui/material";

/**
 * Para detalle full ver ConfigGrafico.jsx
 *
 * selected: horas seleccionadas
 * onChange: funcion para el cambio de horas
 * isLoadingAPI: funcion para saber cuando esta listo el boton
 *
 * Para agregar mas botones, agregar al arreglo opcionesHoras
 * con el label y el value correspondiente.
 */

const opcionesHoras = [
  { label: "10m", value: 0.167 },
  { label: "1h", value: 1 },
  { label: "3h", value: 3 },
  { label: "6h", value: 6 },
  { label: "12h", value: 12 },
  // { label: "24h", value: 24 },
];

const BotonesHoras = ({ selected, onChange, isLoadingAPI }) => {
  return (
    <ButtonGroup size="small" variant="outlined" color="secondary">
      {opcionesHoras.map(({ label, value }) => (
        <Button
          key={label}
          disabled={isLoadingAPI}
          variant={selected === value ? "contained" : "outlined"}
          onClick={() => onChange(value)}
        >
          {label}
        </Button>
      ))}
    </ButtonGroup>
  );
};

export default BotonesHoras;
