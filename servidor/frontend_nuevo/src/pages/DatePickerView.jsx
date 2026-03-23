import SuperCaja from "../components/StyleComponentes/SuperCaja";
import PaperBox from "../components/StyleComponentes/PaperBox";
import { Box, TextField, Typography, Button, Grid } from "@mui/material";
// Gráficos de los sensores a tiempo real
import { useEffect, useState } from "react";

import { useTheme, useMediaQuery } from "@mui/material";

import GraficoTiempoReal from "../components/GraphComponents/GraficoEcharts";
import GraficoTempRpm from "../components/GraphComponents/GraficoTempRpm";
import GraficoCampoVsTemp from "../components/GraphComponents/GraficoCampoVsTemp";

import TempRpm from "../components/GraphComponents/InfoComponents/TempRpm";

import useEntreFechas from "../api/apiEntreFechas";
import SelectorFechas from "../components/DatePickerComponents/DatePicker";
import ConfigEntreFechas from "../components/DatePickerComponents/ConfigEntreFechas";
import { Fab } from "@mui/material";
import { SwapHoriz } from "@mui/icons-material"; // ícono de ejemplo
import ShowChartIcon from "@mui/icons-material/ShowChart";

import { API_PEDIR_AJUSTES } from "../utils/ApiTypes";
import axios from "axios";

const DatePickerView = () => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("lg")); // lg y más grande

  // sensor id
  const [sensorId, setSensorId] = useState(null);

  // Estados para los sliders del gráfico
  const [minTT, setMinTT] = useState(-30000);
  const [maxTT, setMaxTT] = useState(30000);
  const [minTB, setMinTB] = useState(-3000);
  const [maxTB, setMaxTB] = useState(3000);

  // Estado para el piso de descargas
  const [pisoDescargas, setPisoDescargas] = useState(100);

  // Estado para manjear el ajuste
  const [usarAjuste, setUsarAjuste] = useState(false);

  // Estado para manejar las fechas seleccionadas
  const [fechaInicio, setFechaInicio] = useState(null);
  const [fechaFin, setFechaFin] = useState(null);

  const [usarGraficoTemp, setUsarGraficoTemp] = useState(true);

  //ajustes acutales
  const [usarAjusteActual, setUsarAjusteActual] = useState(false);
  const [ajusteViejoJson, setAjusteViejoJson] = useState({});

  // Store
  const { dataGrafico, dataTempRpm, isLoadingAPI, errorRequest, fetchData } =
    useEntreFechas();

  const handleBuscarFechas = ({ desde, hasta, id }) => {
    // Seteamos las fechas
    setFechaInicio(desde);
    setFechaFin(hasta);
    setSensorId(id);

    const formato = "YYYY-MM-DD HH:mm:ss";
    const desdeStr = desde.format(formato);
    const hastaStr = hasta.format(formato);

    // Convertimos a string para el fetch
    // const fechaInicioStr = desde.format("YYYY-MM-DDTHH:mm:ss");
    // const fechaFinStr = hasta.format("YYYY-MM-DDTHH:mm:ss");

    // Llamamos al fetch con las fechas
    fetchData(id, desdeStr, hastaStr);

    // pedir datos del ajuste anterior

    // const fetchAjuste = async () => {
    //   try {
    //     console.log(`Calibracion> Request de calibracion...`);
    //     const response = await axios.get(API_PEDIR_AJUSTES, {
    //       params: {
    //         molino_id: id,
    //       },
    //     });

    //     const nuevosDatos = response.data;

    //     console.log("Dashboard> Datos de dashboards recibidos:", nuevosDatos);

    //     // Actualizamos el estado con los nuevos datos
    //     setAjusteViejoJson(nuevosDatos);
    //   } catch (error) {
    //     console.error("Calibracion> Error al pedir:", error);
    //     // setErrorRequest(true);
    //   }
    //   // setIsLoading(false);
    // };

    // Llamamos a la función inmediatamente al montar
    // fetchAjuste();
  };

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

          <Grid size={{ xs: 12, lg: 12 }}>
            <Box
              sx={{
                width: "100%",
                height: { xs: "90lvh", lg: "55dvh" },
              }}
            >
              {/* acá ta el gráfico */}

              {fechaInicio && fechaFin ? (
                <PaperBox>
                  <GraficoTiempoReal
                    dataGrafico={dataGrafico}
                    isLoading={isLoadingAPI}
                    sensorId={sensorId}
                    max_hours={0}
                    hora_arranque={true}
                    minTT={minTT}
                    maxTT={maxTT}
                    minTB={minTB}
                    maxTB={maxTB}
                    usarAjusteActual={usarAjusteActual}
                    ajusteActualJson={ajusteViejoJson}
                    pisoDescargas={pisoDescargas}
                    modo={"fechas"}
                  />
                </PaperBox>
              ) : (
                <PaperBox>
                  <Typography variant="h6" align="center">
                    Seleccioná fecha de inicio y fin para ver el gráfico.
                  </Typography>
                </PaperBox>
              )}
            </Box>
          </Grid>

          <Grid size={{ xs: 6, lg: 3 }}>
            <Box
              sx={{
                width: "100%",
                height: "100%",
              }}
            >
              <PaperBox>
                <SelectorFechas
                  onBuscar={handleBuscarFechas}
                  usarAjusteActual={usarAjusteActual}
                  setUsarAjusteActual={setUsarAjusteActual}
                />
              </PaperBox>
            </Box>
          </Grid>

          {/* Configuracion de grafico */}
          <Grid size={{ xs: 6, lg: 3 }}>
            <Box sx={{ width: "100%", height: "100%" }}>
              <PaperBox>
                <ConfigEntreFechas
                  usarAjuste={usarAjuste}
                  setUsarAjuste={setUsarAjuste}
                  minTT={minTT}
                  maxTT={maxTT}
                  setMinTT={setMinTT}
                  setMaxTT={setMaxTT}
                  minTB={minTB}
                  maxTB={maxTB}
                  setMinTB={setMinTB}
                  setMaxTB={setMaxTB}
                  pisoDescargas={pisoDescargas}
                  setPisoDescargas={setPisoDescargas}
                />
              </PaperBox>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, lg: 6 }}>
            <Box sx={{ width: "100%", height: { xs: "80lvh", lg: "100%" } }}>
              {fechaInicio && fechaFin ? (
                <PaperBox sx={{ position: "relative" }}>
                  {/* <Fab
                    size="small"
                    color="secondary"
                    onClick={() => setUsarGraficoTemp((prev) => !prev)}
                    sx={{
                      position: "absolute",
                      top: 250,
                      // right: 10,
                      boxShadow: 0,
                      backgroundColor: "rgba(255, 125, 00, 0.85)", // semitransparente
                      "&:hover": {
                        backgroundColor: "rgba(0,0,0,0.6)", // hover más oscuro
                      },
                    }}
                  >
                    <ShowChartIcon />
                  </Fab> */}

                  {usarGraficoTemp ? (
                    <GraficoTempRpm
                      dataGrafico={dataGrafico}
                      dataTempRpm={dataTempRpm}
                      isLoading={isLoadingAPI}
                      sensorId={sensorId}
                      max_hours={0}
                      modo="fechas"
                    />
                  ) : (
                    <GraficoCampoVsTemp
                      dataGrafico={dataGrafico}
                      dataTempRpm={dataTempRpm}
                      isLoading={isLoadingAPI}
                      sensorId={sensorId}
                      max_hours={0}
                    />
                  )}
                </PaperBox>
              ) : (
                <PaperBox>
                  <Typography variant="h6" align="center">
                    Seleccioná fecha de inicio y fin para ver el gráfico.
                  </Typography>
                </PaperBox>
              )}
            </Box>
          </Grid>
          {/* Temperatura y rpm */}
          {/* Fin de toda la grilla */}
        </Grid>
      </Box>
    </SuperCaja>
  );
};

export default DatePickerView;
