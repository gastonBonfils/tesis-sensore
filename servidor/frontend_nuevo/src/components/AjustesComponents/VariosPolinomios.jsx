import PaperBox from "../StyleComponentes/PaperBox";
import { Box, TextField, Typography, Button } from "@mui/material";
import { useState, useEffect } from "react";

import Polinomio from "./Polinomio";

const VariosPolinomios = ({ onChange }) => {
  const [cantPolinomios, setCantPolinomios] = useState(3);
  const [polinomiosData, setPolinomiosData] = useState(
    Array(cantPolinomios).fill(null)
  );

  // Llamar al padre cuando cambian los datos
  useEffect(() => {
    if (onChange) {
      onChange(polinomiosData);
    }
  }, [polinomiosData, onChange]);

  // Actualiza el dato en la posición correspondiente
  const handlePolinomioChange = (index, datos) => {
    setPolinomiosData((prev) => {
      const nuevos = [...prev];
      nuevos[index] = datos;
      return nuevos;
    });
  };

  const handleCambiarCantidad = (delta) => {
    const nuevaCantidad = Math.max(1, cantPolinomios + delta);
    setCantPolinomios(nuevaCantidad);

    setPolinomiosData((prev) => {
      const copia = [...prev];
      if (nuevaCantidad > copia.length) {
        // Agrego nuevos vacíos
        return [...copia, ...Array(nuevaCantidad - copia.length).fill(null)];
      } else {
        // Reduzco el array
        return copia.slice(0, nuevaCantidad);
      }
    });
  };

  return (
    <Box>
      {/* Selector de cantidad de polinomios */}
      <PaperBox
        sx={{
          width: 400,
          mx: "auto", // centra horizontalmente (margin-left + margin-right auto)
          mt: 2, // opcional: margen superior
          p: 2, // opcional: padding interno
        }}
      >
        <Box display="flex" alignItems="center" justifyContent="center" gap={2}>
          <Typography variant="h6">
            Cantidad de polinomios: {cantPolinomios}
          </Typography>
          <Button variant="contained" onClick={() => handleCambiarCantidad(-1)}>
            -
          </Button>
          <Button variant="contained" onClick={() => handleCambiarCantidad(1)}>
            +
          </Button>
        </Box>
      </PaperBox>

      {Array.from({ length: cantPolinomios }, (_, i) => (
        <PaperBox key={i} mb={2}>
          <Polinomio onChange={(datos) => handlePolinomioChange(i, datos)} />
        </PaperBox>
      ))}

      {/* Debug: mostrar todos los datos juntos */}
      {/* <pre>{JSON.stringify(polinomiosData, null, 2)}</pre> */}
    </Box>
  );
};

export default VariosPolinomios;
