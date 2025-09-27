// Gráficos de los sensores a tiempo real
import { useEffect, useState } from "react";
import { data, useParams } from "react-router-dom";

import { Box, Grid, Button } from "@mui/material";
import { useTheme, useMediaQuery } from "@mui/material";

import GraficoTiempoReal from "../components/GraphComponents/GraficoEcharts";
import GrupoSemaforo from "../components/SemaforoComponents/GrupoSemaforos";
import GraficoTempRpm from "../components/GraphComponents/GraficoTempRpm";

import ConfigGrafico from "../components/GraphComponents/ConfigGrafico";
import IntervalInfo from "../components/GraphComponents/InfoComponents/IntervalInfo";
import TempRpm from "../components/GraphComponents/InfoComponents/TempRpm";
import ControlInfo from "../components/GraphComponents/InfoComponents/ControlInfo";
import MapaMolino from "../components/MapComponentes/MapComponent";

import PaperBox from "../components/StyleComponentes/PaperBox";
import SuperCaja from "../components/StyleComponentes/SuperCaja";

import useSensorDatosStore from "../api/apiStore";

import { Fab } from "@mui/material";
import { SwapHoriz } from "@mui/icons-material"; // ícono de ejemplo
import ShowChartIcon from "@mui/icons-material/ShowChart";

// Esto sería la pagina invocando al componente de grafico
const RealTimeChart = () => {
  const { sensorId } = useParams(); // esto te da la ID desde la URL

  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("lg")); // lg y más grande

  // Estado para manejar la cantidad de horas seleccionadas
  const [selectedHours, setSelectedHours] = useState(1);

  // Estados para los sliders del gráfico
  const [minTT, setMinTT] = useState(-30000);
  const [maxTT, setMaxTT] = useState(30000);
  const [minTB, setMinTB] = useState(-3000);
  const [maxTB, setMaxTB] = useState(3000);

  const [pisoDescargas, setPisoDescargas] = useState(100);

  const [usarGraficoTemp, setUsarGraficoTemp] = useState(false);

  /** -------- logica del store de datos -----------------------
   * El store es como un bicho que maneja los datos del molino actual
   * Para usarlo llamamos a useSensorDatsoStore y declaramos como const
   * los datos/funciones que querramos usar
   * Acá por ejemplo le pedimos casi todo (FALTA MANEJO DE ERROR)
   * En particular, le pedimos las funciones de request (fetchInitialData y
   * start/stop Polling) las cuales usamos para iniciar el polling.
   * Este store de datos se va actualizando a su ritmo (actualiza todos los data)
   * y los pasamos a los disintos componentes para que lo usen.
   * Esto es un golazo porque permite reutilizar las componentes sin ligarlas
   * a las request y eso
   *  */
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

  // bool para saber si el molino ta apagado
  const molinoApagado = hora_arranque === null;

  {
    /* 
      Explicación de como entiendo yo la grilla
      La grilla responde a si esta en celular o no
      Por como entiendo MUI usa un sistema de 12 "columnas virtuales"
      Es decir
      si vos queres que algo ocupe el 50% de la pantalla pones 6
      En este caso, la propiedad size={{}} toma varios bichitos
      xs <- cuanto queres que ocupe en small (pantallas chicas)
      lg <- cuanto queres que ocupe en large (pantallas de pc)

      Por lo tanto el size va a cambiar segun si estas en celular o comptuadora

      Por ejemplo
      Todo tiene xs:12 por lo que en celular todo esta encima del otro
      */
  }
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
                height: { xs: "90lvh", lg: "55dvh" },
              }}
            >
              {/* acá ta el gráfico */}
              <PaperBox>
                <GraficoTiempoReal
                  dataGrafico={dataGrafico}
                  isLoading={isLoadingAPI}
                  sensorId={sensorId}
                  max_hours={selectedHours}
                  hora_arranque={hora_arranque}
                  // disabled={botonesDeshabilitados}
                  minTT={minTT}
                  maxTT={maxTT}
                  minTB={minTB}
                  maxTB={maxTB}
                  pisoDescargas={pisoDescargas}
                  usarAjuste={true}
                />
              </PaperBox>
            </Box>
          </Grid>

          {/* Semaforo. El semaforo se oculta si estamos en celular
           * Si estamos en pc se muestra en los ultimos 4/12
           * Si estamos en celular, no lo mostramos
           */}
          {isDesktop && (
            <Grid size={{ xs: 12, lg: 3 }}>
              <Box
                sx={{
                  // esta liniita me dice de esconder o no segun si celu o pc

                  width: "100%",
                  height: { lg: "55dvh" },
                }}
              >
                {/* le pasamos el isDesktop para cortar el polling */}
                <PaperBox>
                  <GrupoSemaforo />
                </PaperBox>
              </Box>
            </Grid>
          )}

          {/* 🟩 Fila 2
           * La idea por ahora es
           * 3/12 Config grafico
           * 3/12 Ultimos datos (ver de cambiar)
           * 2/12 Tempertarura y rpm
           * 4/12 Alertas
           *
           * ESto es sujeto a cambio pero los primeros elementos debe ser
           * de 8 columnas para coordinar con el grafico
           */}

          {/* Configuracion de grafico */}
          <Grid size={{ xs: 6, lg: 3 }}>
            <Box sx={{ width: "100%", height: { xs: "90lvh", lg: "100%" } }}>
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
                  // descargas
                  pisoDescargas={pisoDescargas}
                  setPisoDescargas={setPisoDescargas}
                />
              </PaperBox>
            </Box>
          </Grid>
          {/* Temperatura y rpm */}
          <Grid size={{ xs: 6, lg: 3 }}>
            <Box sx={{ width: "100%", height: { xs: "90lvh", lg: "100%" } }}>
              <PaperBox sx={{ position: "relative" }}>
                {/* Botón circular flotante */}
                <Fab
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
                </Fab>
                {usarGraficoTemp ? (
                  <GraficoTempRpm
                    dataGrafico={dataGrafico}
                    dataTempRpm={dataTempRpm}
                    isLoading={isLoadingAPI}
                    sensorId={sensorId}
                    max_hours={0}
                  />
                ) : (
                  <TempRpm
                    dataTempRpm={dataTempRpm}
                    isLoadingAPI={isLoadingAPI}
                    sensorId={sensorId}
                    molinoApagado={molinoApagado}
                    // info control
                    dataControl={dataControl}
                  />
                )}
                {/* boton aca */}
              </PaperBox>
            </Box>
          </Grid>
          {/* Info de tiempo */}
          {/* {isDesktop && ( */}
          <Grid size={{ xs: 6, lg: 3 }}>
            <Box sx={{ width: "100%", height: "100%" }}>
              <PaperBox>
                <IntervalInfo
                  dataInterval={dataInterval}
                  isLoadingAPI={isLoadingAPI}
                  sensorId={sensorId}
                />
              </PaperBox>
            </Box>
          </Grid>
          {/* )} */}
          {/* Control y Alertas */}
          {/* {isDesktop && ( */}
          <Grid size={{ xs: 6, lg: 3 }}>
            <Box sx={{ width: "100%", height: "100%" }}>
              <PaperBox>
                {/* <ControlInfo sensorId={sensorId} dataControl={dataControl} /> */}
                <MapaMolino />
              </PaperBox>
            </Box>
          </Grid>
          {/* )} */}

          {/* Fin de toda la grilla */}
        </Grid>
      </Box>
    </SuperCaja>
  );
};

export default RealTimeChart;
