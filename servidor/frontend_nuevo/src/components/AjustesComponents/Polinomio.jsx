import { useState, useEffect } from "react";
import { Box, TextField, Typography, Divider } from "@mui/material";
const Polinomio = ({ onChange }) => {
  const [grado, setGrado] = useState(2);
  const [rango, setRango] = useState({ desde: 0, hasta: 10 });
  const [coeficientes, setCoeficientes] = useState(Array(grado + 1).fill(0));

  /* Enviar datos al padre cuando algo cambia
   * Este bichito (de alguna manera) le pasa los datos al padre
   * cuando hay un cambio
   *
   */
  useEffect(() => {
    if (onChange) {
      onChange({
        grado,
        rango,
        coeficientes,
      });
    }
  }, [grado, rango, coeficientes]);
  // aca antes habia un onChange en las dependecias pero lo saque porque mataba todo

  // Cuando cambia el grado, ajustamos el array de coeficientes
  const handleGradoChange = (e) => {
    const nuevoGrado = Math.max(parseInt(e.target.value) || 0, 0);
    setGrado(nuevoGrado);
    setCoeficientes(Array(nuevoGrado + 1).fill(0));
  };

  const handleRangoChange = (e) => {
    const { name, value } = e.target;
    setRango((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCoefChange = (i, value) => {
    const nuevosCoef = [...coeficientes];
    // Permitimos escribir "-", ".", "-.", etc. mientras tanto
    nuevosCoef[i] = value;
    setCoeficientes(nuevosCoef);
  };

  return (
    <Box
      display="flex"
      flexDirection="row"
      alignItems="center" // centrar verticalmente
      gap={2}
    >
      {/* Grado */}
      <TextField
        label="Grado"
        type="number"
        value={grado}
        onChange={handleGradoChange}
        sx={{ width: 60 }}
        error={isNaN(parseFloat(grado)) && grado !== ""}
        helperText={
          isNaN(parseFloat(grado)) && grado !== "" ? "Número inválido" : ""
        }
      />
      <Divider orientation="vertical" flexItem />
      {/* Rango */}

      <Box
        display="flex"
        gap={2}
        alignItems="center" // centrar verticalmente
      >
        <Typography variant="h6">[ </Typography>
        <TextField
          label="Desde"
          // type="number"
          type="text"
          name="desde"
          value={rango.desde}
          onChange={handleRangoChange}
          sx={{ width: 100 }}
          error={isNaN(parseFloat(rango.desde)) && rango.desde !== ""}
          helperText={
            isNaN(parseFloat(rango.desde)) && rango.desde !== ""
              ? "Número inválido"
              : ""
          }
        />
        -
        <TextField
          label="Hasta"
          // type="number"
          name="hasta"
          value={rango.hasta}
          onChange={handleRangoChange}
          sx={{ width: 100 }}
          error={isNaN(parseFloat(rango.hasta)) && rango.hasta !== ""}
          helperText={
            isNaN(parseFloat(rango.hasta)) && rango.hasta !== ""
              ? "Número inválido"
              : ""
          }
        />
        <Typography variant="h6">] </Typography>
      </Box>
      <Divider orientation="vertical" flexItem />
      {/* Coeficientes */}
      <Box
        display="flex"
        gap={2}
        flexWrap="wrap"
        alignItems="center" // centrar verticalmente
        flexDirection="row"
      >
        {coeficientes.map((valor, i) => (
          <Box
            display="flex"
            gap={2}
            flexWrap="wrap"
            alignItems="center" // centrar verticalmente
            flexDirection="row"
          >
            <TextField
              key={i}
              label={`a${i}`}
              // type="number"
              value={valor}
              onChange={(e) => handleCoefChange(i, e.target.value)}
              inputProps={{ step: "any" }}
              sx={{ width: 100 }}
            />

            <Typography variant="h6">
              {grado !== i ? `* x^${grado - i} + ` : ""}
            </Typography>
          </Box>
        ))}
      </Box>
      {/* Mostrar valores actuales (debug) */}
      {/* <Box>
        <Typography variant="body2">
          Rango: [{rango.desde}, {rango.hasta}]
        </Typography>
        <Typography variant="body2">
          Coeficientes: {JSON.stringify(coeficientes)}
        </Typography>
      </Box> */}
    </Box>
  );
};

export default Polinomio;
