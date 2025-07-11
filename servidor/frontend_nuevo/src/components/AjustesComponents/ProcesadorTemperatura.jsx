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
// import GraficoAjustes from "./GraficosAjustes";
import GraficoTemp from "./GraficosTemperatura";
import InputTempBase from "./TemperaturaBase";

/**
 * Este codigo es un desaste
 * que ande es por intervención divida
 * todo loq eu hice hoy es un desastre total
 * una bomba que en un par de dias me reventara en la cara
 *
 * todo fue hecho con chatgpt fuera de joda
 * toy quemadisimo
 */

const TemperaturaGrande = ({ datosTotales, setDatosTotales, tipo = null }) => {
  const [basePositivo, setBasePositivo] = useState({
    rango: { desde: 0.0, hasta: 20.0 },
    valorBase: 100.0,
  });
  const [polinomiosPositivos, setPolinomiosPositivos] = useState([]);

  const [baseNegativo, setBaseNegativo] = useState({
    rango: { desde: 0.0, hasta: 20.0 },
    valorBase: -100.0,
  });

  const [polinomiosNegativos, setPolinomiosNegativos] = useState([]);

  const handleBasePositivoChange = (nuevosDatos) => {
    setBasePositivo(nuevosDatos);
    setDatosTotales((prev) => ({
      ...prev,
      base_positivo: nuevosDatos,
    }));
  };

  const handlePolinomiosPositivosChange = (nuevosDatos) => {
    setPolinomiosPositivos(nuevosDatos);
    setDatosTotales((prev) => ({
      ...prev,
      polinomios_positivos: nuevosDatos,
    }));
  };

  const handleBaseNegativoChange = (nuevosDatos) => {
    setBaseNegativo(nuevosDatos);
    setDatosTotales((prev) => ({
      ...prev,
      base_negativo: nuevosDatos,
    }));
  };

  const handlePolinomiosNegativosChange = (nuevosDatos) => {
    setPolinomiosNegativos(nuevosDatos);
    setDatosTotales((prev) => ({
      ...prev,
      polinomios_negativos: nuevosDatos,
    }));
  };

  return (
    <Box>
      <Box display="flex" flexDirection="column" gap={2}>
        <PaperBox
          display="flex"
          flexDirection="row"
          alignItems="center"
          width="fit-content"
          mx="auto"
        >
          <Typography variant="h5">AJUSTES POSITIVOS</Typography>
        </PaperBox>

        <InputTempBase onChange={handleBasePositivoChange} />
        <VariosPolinomios onChange={handlePolinomiosPositivosChange} />

        {/* <pre>{JSON.stringify(basePositivo, null, 2)}</pre> */}
        {/* <pre>{JSON.stringify(polinomiosPositivos, null, 2)}</pre> */}
        <Divider></Divider>
        <Divider></Divider>
        <Divider></Divider>
        <PaperBox
          display="flex"
          flexDirection="row"
          alignItems="center"
          width="fit-content"
          mx="auto"
        >
          <Typography variant="h5">AJUSTES NEGATIVOS</Typography>
        </PaperBox>

        <InputTempBase onChange={handleBaseNegativoChange} />
        <VariosPolinomios onChange={handlePolinomiosNegativosChange} />

        {/* <pre>{JSON.stringify(baseNegativo, null, 2)}</pre> */}
        {/* <pre>{JSON.stringify(polinomiosNegativos, null, 2)}</pre> */}

        {/* <PaperBox>
          <GraficoTemp datosGrafico={datosTotales} tipo={tipo} />
        </PaperBox> */}
      </Box>
    </Box>
  );
};

export default TemperaturaGrande;
