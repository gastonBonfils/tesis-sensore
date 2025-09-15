import { useState, useEffect } from "react";
import { Box, TextField, Typography, Divider } from "@mui/material";
const PolinomioAjusteFinal = ({ onChange }) => {
  const [grado, setGrado] = useState(1);
  //   const [rango, setRango] = useState({ desde: 0, hasta: 0 });
  const [coeficientes, setCoeficientes] = useState(Array(grado + 1).fill(0));

  /* Enviar datos al padre cuando algo cambia
   * Este bichito (de alguna manera) le pasa los datos al padre
   * cuando hay un cambio
   *
   */
  useEffect(() => {
    if (onChange) {
      onChange({
        // grado,

        coeficientes,
      });
    }
  }, [grado, coeficientes]);
  // aca antes habia un onChange en las dependecias pero lo saque porque mataba todo

  // Cuando cambia el grado, ajustamos el array de coeficientes
  const handleGradoChange = (e) => {
    const nuevoGrado = Math.max(parseInt(e.target.value) || 0, 0);
    setGrado(nuevoGrado);
    setCoeficientes(Array(nuevoGrado + 1).fill(0));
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
      {/* <TextField
        label="Grado"
        type="number"
        value={grado}
        onChange={handleGradoChange}
        sx={{ width: 60 }}
        error={isNaN(parseFloat(grado)) && grado !== ""}
        helperText={
          isNaN(parseFloat(grado)) && grado !== "" ? "Número inválido" : ""
        }
      /> */}

      {/* <Divider orientation="vertical" flexItem /> */}
      {/* Coeficientes */}
      {coeficientes.map((valor, i) => (
        <Box
          key={i} // <-- ACÁ VA EL KEY
          display="flex"
          gap={2}
          flexWrap="wrap"
          alignItems="center"
          flexDirection="row"
        >
          {i === 0 && ( //al final esto es una constante que multiplica todo
            //simulamos haciendo un poli de grado 1 con ordenada 0
            <Box
              display="flex"
              gap={2}
              flexWrap="wrap"
              alignItems="center"
              flexDirection="row"
            >
              <TextField
                label={`a${i}`}
                value={valor}
                onChange={(e) => handleCoefChange(i, e.target.value)}
                sx={{ width: 100 }}
              />
              <Typography variant="h6">
                {/* {grado !== i ? `* x^${grado - i} + ` : ""} */}
                {"* P(x)"}
              </Typography>
            </Box>
          )}
        </Box>
      ))}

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

export default PolinomioAjusteFinal;
