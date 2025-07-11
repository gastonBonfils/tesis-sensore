import { useState, useEffect } from "react";
import { Box, TextField, Typography, Divider } from "@mui/material";
import PaperBox from "../StyleComponentes/PaperBox";

/**
 * Esto es solo el input de temperatura base (rango y valor base)
 * @param {*} param0
 * @returns
 */

const InputTempBase = ({ onChange }) => {
  //   const [grado, setGrado] = useState(1);
  const [rango, setRango] = useState({ desde: 0.0, hasta: 20.0 });
  //   const [coeficientes, setCoeficientes] = useState(Array(grado + 1).fill(0));
  const [valorBase, setValorBase] = useState(100.0);

  /* Enviar datos al padre cuando algo cambia
   * Este bichito (de alguna manera) le pasa los datos al padre
   * cuando hay un cambio
   *
   */
  useEffect(() => {
    if (onChange) {
      onChange({
        rango,
        valorBase,
      });
    }
  }, [rango, valorBase]);
  // aca antes habia un onChange en las dependecias pero lo saque porque mataba todo

  // Cuando cambia el grado, ajustamos el array de coeficientes

  const handleRangoChange = (e) => {
    const { name, value } = e.target;
    setRango((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleValorBaseChange = (e) => {
    const value = e.target.value;
    setValorBase(value);
  };

  return (
    <PaperBox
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

      <TextField
        label="Valor Base"
        type="text"
        value={valorBase}
        onChange={handleValorBaseChange}
        sx={{ width: 100 }}
        error={isNaN(parseFloat(valorBase)) && valorBase !== ""}
        helperText={
          isNaN(parseFloat(valorBase)) && valorBase !== ""
            ? "Número inválido"
            : ""
        }
      />

      {/* Mostrar valores actuales (debug) */}
      {/* <Box>
        <Typography variant="body2">
          Rango: [{rango.desde}, {rango.hasta}]
        </Typography>
        <Typography variant="body2">
          Coeficientes: {JSON.stringify(coeficientes)}
        </Typography>
      </Box> */}
    </PaperBox>
  );
};

export default InputTempBase;
