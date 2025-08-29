import SuperCaja from "../components/StyleComponentes/SuperCaja";
import PaperBox from "../components/StyleComponentes/PaperBox";
import { Box, TextField, Typography, Button, Grid } from "@mui/material";
// Gráficos de los sensores a tiempo real
import { useEffect, useState } from "react";
import { data, useParams } from "react-router-dom";

import { useTheme, useMediaQuery } from "@mui/material";

import GraficoEntreFechas from "../components/DatePickerComponents/GraficoEntreFechas";
// import GrupoSemaforo from "../components/SemaforoComponents/GrupoSemaforos";
import GraficoTiempoReal from "../components/GraphComponents/GraficoEcharts";
import GraficoTempRpm from "../components/GraphComponents/GraficoTempRpm";
import GraficoTempConCampo from "../components/GraphComponents/GraficoTempConCampo";

import ConfigGrafico from "../components/GraphComponents/ConfigGrafico";
import IntervalInfo from "../components/GraphComponents/InfoComponents/IntervalInfo";
import TempRpm from "../components/GraphComponents/InfoComponents/TempRpm";

// import useSuperEntreFechas from "../api/apiSuperEntreFechas";
import useSensorDatosStore from "../api/apiStore";

import SelectorFechas from "../components/DatePickerComponents/DatePicker";
import ConfigEntreFechas from "../components/DatePickerComponents/ConfigEntreFechas";

const FullView = () => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("lg")); // lg y más grande

  // sensor id
  const { sensorId } = useParams(); // esto te da la ID desde la URL

  const [selectedHours, setSelectedHours] = useState(1);

  // Estados para los sliders del gráfico
  const [minTT, setMinTT] = useState(-30000);
  const [maxTT, setMaxTT] = useState(30000);
  const [minTB, setMinTB] = useState(-3000);
  const [maxTB, setMaxTB] = useState(3000);

  // Estado para manjear el ajuste
  const [usarAjuste, setUsarAjuste] = useState(true);

  // Estado para manejar las fechas seleccionadas
  const [fechaInicio, setFechaInicio] = useState(null);
  const [fechaFin, setFechaFin] = useState(null);

  // Estado para manejra el ID del sensor
  // const { sensorId } = useParams(); // esto te da la ID desde la URL

  const {
    dataGrafico,
    dataTempRpm,
    dataInterval,
    isLoadingAPI,
    errorRequest,
    dataControl,
    hora_arranque,
    fetchInitialData,
    startPolling,
    stopPolling,
  } = useSensorDatosStore();

  useEffect(() => {
    if (sensorId) {
      fetchInitialData(sensorId, selectedHours);
      startPolling(sensorId);
    }

    return () => {
      stopPolling();
    };
  }, [sensorId, selectedHours]); // agregamos selectedHours como dependencia

  return (
    <SuperCaja>
      <Box
        sx={{
          flexGrow: 1,
          px: 2,
        }}
      >
        <Grid container spacing={2}>
          {/* FILA 1 */}
          {/* Para pantallas chicas, el grafico ocupa 100% del espacio horiz
           * Mientras que para pantallas grandes ocupa el 8/12
           */}
          <Grid size={{ xs: 12, lg: 9 }}>
            <Box
              sx={{
                /**El espacio horizontal queda definido del size de la grid
                 * Mientras que el espacio vertical lo definimos como
                 * 80% del display en pantalla chica
                 * De esta manera siempre se ve el grafico en cualquier screen
                 */
                width: "100%",
                // PORQUE lvh Y NO dvh. lvh usa el espacio mas mas grandecito
                // entonces arregla un problema de que el grafico se achucaba
                // cuando aparecia la barra del navegador, lo cual era MUY molesto
                height: { xs: "80lvh", lg: "80dvh" },
              }}
            >
              {/* acá ta el gráfico */}

              <PaperBox>
                <GraficoTiempoReal
                  dataGrafico={dataGrafico}
                  isLoading={isLoadingAPI}
                  sensorId={sensorId}
                  max_hours={selectedHours}
                  hora_arranque={true} //le clavo true para que no se ponga en blanco y negro
                  minTT={minTT}
                  maxTT={maxTT}
                  minTB={minTB}
                  maxTB={maxTB}
                  usarAjuste={usarAjuste}
                />
              </PaperBox>
            </Box>
          </Grid>

          {/* Configuracion de grafico */}
          <Grid size={{ xs: 6, lg: 3 }}>
            <Box sx={{ width: "100%", height: "100%" }}>
              <PaperBox>
                <ConfigGrafico
                  // Cosas de los botones
                  selected={selectedHours}
                  onChange={setSelectedHours}
                  // Este es para que queden desactivados
                  isLoadingAPI={isLoadingAPI}
                  // Cosas de los sliders
                  minTT={minTT}
                  maxTT={maxTT}
                  setMinTT={setMinTT}
                  setMaxTT={setMaxTT}
                  minTB={minTB}
                  maxTB={maxTB}
                  setMinTB={setMinTB}
                  setMaxTB={setMaxTB}
                  mostrarAjuste={true}
                  usarAjuste={usarAjuste}
                  setUsarAjuste={setUsarAjuste}
                />
              </PaperBox>
            </Box>
          </Grid>
          {/* Temperatura y rpm */}
          <Grid size={{ xs: 12, lg: 9 }}>
            <Box
              sx={{
                width: "100%",
                height: { xs: "80lvh", lg: "80dvh" },
              }}
            >
              {/* acá ta el gráfico */}

              <PaperBox>
                <GraficoTempRpm
                  dataGrafico={dataGrafico}
                  dataTempRpm={dataTempRpm}
                  isLoading={isLoadingAPI}
                  sensorId={sensorId}
                  max_hours={selectedHours}
                  hora_arranque={hora_arranque}
                />
              </PaperBox>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, lg: 9 }}>
            <Box
              sx={{
                width: "100%",
                height: { xs: "80lvh", lg: "80dvh" },
              }}
            >
              {/* acá ta el gráfico */}

              <PaperBox>
                <GraficoTempConCampo
                  dataGrafico={dataGrafico}
                  dataTempRpm={dataTempRpm}
                  isLoading={isLoadingAPI}
                  sensorId={sensorId}
                  max_hours={selectedHours}
                  hora_arranque={hora_arranque}
                />
              </PaperBox>
            </Box>
          </Grid>
          {/* Fin de toda la grilla */}
        </Grid>
      </Box>
    </SuperCaja>
  );
};

export default FullView;
