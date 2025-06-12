/**
 * Un polinomio tiene
 * rango === [min, max]
 * grado === grado
 * Por cada grado tiene coeficientes
 *
 * Por lo que por cada grado una input box acompañado de un x^i
 *
 */
import React, { useState } from "react";
import { TextField, Box } from "@mui/material";

const GradoInput = () => {
  const [grado, setGrado] = useState(1);

  return (
    <TextField
      label="Grado"
      type="number"
      value={grado}
      onChange={(e) => setGrado(e.target.value)}
    />
  );
};

const RangoInput = () => {
  const [min, setMin] = useState(0.0);
  const [max, setMax] = useState(10.0);
};

const Poliniomio = () => {
  /**
   *  Debe consistir de:
   * Una input box para el grado (en forma de numero con flechita)
   * Dos input boxes para el rango
   *
   * for i to grado: input box para coeficiente
   */
  return (
    <Box
      display="flex"
      flexDirection="row" // opcional, ya que "row" es el valor por defecto
      gap={2} // espacio entre elementos
      alignItems="center" // alineación vertical (opcional)
    >
      <GradoInput />
    </Box>
  );
};

export default Poliniomio;
