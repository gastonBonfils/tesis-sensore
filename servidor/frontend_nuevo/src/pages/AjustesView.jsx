import Polinomio from "../components/AjustesComponents/Polinomio";
import SuperCaja from "../components/StyleComponentes/SuperCaja";
import PaperBox from "../components/StyleComponentes/PaperBox";
import { useState } from "react";
import { Box, TextField, Typography, Button, Tabs, Tab } from "@mui/material";

import VariosPolinomios from "../components/AjustesComponents/VariosPolinomios";
import { procesarPolinomios } from "../components/AjustesComponents/ProcesarPolinomios";

const AjustesView = () => {
  const [datosTotales, setDatosTotales] = useState([]);

  const handleVariosPolinomiosChange = (nuevosDatos) => {
    setDatosTotales(nuevosDatos);
  };

  const handleProcesarClick = () => {
    procesarPolinomios(datosTotales);
  };

  return (
    <SuperCaja>
      <Box>
        <VariosPolinomios onChange={handleVariosPolinomiosChange} />
      </Box>
      <PaperBox display="flex" justifyContent="center" mt={4}>
        <Button
          variant="contained"
          color="primary"
          onClick={handleProcesarClick}
        >
          Listo los panchos
        </Button>
      </PaperBox>
    </SuperCaja>
  );
};

export default AjustesView;
