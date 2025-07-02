import PaperBox from "../StyleComponentes/PaperBox";
import { useState } from "react";
import { Box, TextField, Typography, Button, Tabs, Tab } from "@mui/material";

import Polinomio from "./Polinomio";
import VariosPolinomios from "./VariosPolinomios";
import GraficoAjustes from "./GraficosAjustes";

const AjusteGrande = ({ datosTotales, setDatosTotales, tipo = null }) => {
  const [datosGrafico, setDatosGrafico] = useState([]);
  const handleVariosPolinomiosChange = (nuevosDatos) => {
    setDatosTotales(nuevosDatos);
  };

  const handleDibujarGrafico = () => {
    setDatosGrafico(datosTotales);
  };

  return (
    <Box>
      <Box>
        <VariosPolinomios onChange={handleVariosPolinomiosChange} />
      </Box>
      <PaperBox display="flex" justifyContent="center" mt={4}>
        <Button variant="contained" onClick={handleDibujarGrafico}>
          Dibujar gráfico
        </Button>
      </PaperBox>
      <PaperBox>
        <GraficoAjustes datosGrafico={datosGrafico} tipo={tipo} />
      </PaperBox>
    </Box>
  );
};

export default AjusteGrande;
