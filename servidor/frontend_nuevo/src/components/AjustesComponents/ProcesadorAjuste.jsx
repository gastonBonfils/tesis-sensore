import PaperBox from "../StyleComponentes/PaperBox";
import { useState } from "react";
import {
  Box,
  TextField,
  Typography,
  Button,
  Tabs,
  Tab,
  Divider,
} from "@mui/material";

import Polinomio from "./Polinomio";
import VariosPolinomios from "./VariosPolinomios";
import GraficoAjustes from "./GraficosAjustes";
import PolinomioAjusteFinal from "./PolinomioAjusteFinal";

const AjusteGrande = ({
  datosTotales,
  setDatosTotales,
  datosLineal,
  setLineal,
  tipo = null,
}) => {
  const [datosGrafico, setDatosGrafico] = useState([]);
  const [ajusteLineal, setAjusteLineal] = useState(null);
  const handleVariosPolinomiosChange = (nuevosDatos) => {
    setDatosTotales(nuevosDatos);
  };

  const handleDibujarGrafico = () => {
    setDatosGrafico(datosTotales);
    setAjusteLineal(datosLineal);
  };

  return (
    <Box>
      <Box>
        <PaperBox
          sx={{
            width: 600,
            mx: "auto", // centra horizontalmente (margin-left + margin-right auto)
            mt: 2, // opcional: margen superior
            p: 2, // opcional: padding interno
          }}
        >
          <Typography variant="h6" align="center" gutterBottom>
            Ecuaciones de campo
          </Typography>
        </PaperBox>
        <VariosPolinomios onChange={handleVariosPolinomiosChange} />
        <Divider sx={{ my: 2 }} />
        {/* ajuste lineal */}
        <PaperBox
          sx={{
            width: 600,
            mx: "auto", // centra horizontalmente (margin-left + margin-right auto)
            mt: 2, // opcional: margen superior
            p: 2, // opcional: padding interno
          }}
        >
          <Typography variant="h6" align="center" gutterBottom>
            Constante de sitio
          </Typography>
        </PaperBox>
        <PaperBox>
          <PolinomioAjusteFinal onChange={(datos) => setLineal(datos)} />
        </PaperBox>
      </Box>
      <Divider sx={{ my: 2 }} />
      {/* grafico */}
      <PaperBox
        display="flex"
        justifyContent="center"
        mt={4}
        sx={{
          width: 600,
          mx: "auto", // centra horizontalmente (margin-left + margin-right auto)
          mt: 2, // opcional: margen superior
          p: 2, // opcional: padding interno
        }}
      >
        <Button variant="contained" onClick={handleDibujarGrafico}>
          Dibujar gráfico
        </Button>
      </PaperBox>
      <PaperBox height={"80%"}>
        <GraficoAjustes
          datosGrafico={datosGrafico}
          ajusteLineal={ajusteLineal}
          tipo={tipo}
        />
      </PaperBox>
    </Box>
  );
};

export default AjusteGrande;
