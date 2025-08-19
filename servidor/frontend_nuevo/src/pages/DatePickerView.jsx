import SuperCaja from "../components/StyleComponentes/SuperCaja";
import PaperBox from "../components/StyleComponentes/PaperBox";
import { Box, TextField, Typography, Button, Grid } from "@mui/material";
// Gráficos de los sensores a tiempo real
import { useEffect, useState } from "react";
import { data, useParams } from "react-router-dom";

import { useTheme, useMediaQuery } from "@mui/material";

import GraficoEntreFechas from "../components/DatePickerComponents/GraficoEntreFechas";
import GraficoTiempoReal from "../components/GraphComponents/GraficoEcharts";
import GrupoSemaforo from "../components/SemaforoComponents/GrupoSemaforos";

import ConfigGrafico from "../components/GraphComponents/ConfigGrafico";
import IntervalInfo from "../components/GraphComponents/InfoComponents/IntervalInfo";
import TempRpm from "../components/GraphComponents/InfoComponents/TempRpm";

import useEntreFechas from "../api/apiEntreFechas";
import SelectorFechas from "../components/DatePickerComponents/DatePicker";
import ConfigEntreFechas from "../components/DatePickerComponents/ConfigEntreFechas";
import axios from "axios";
import { API_DESCARGAR_DATOS } from "../utils/ApiTypes";

function BotonDescarga({ molino, fecha_inicio, fecha_fin }) {
  const hacerRequest = async () => {
    try {
      const res = await axios.get(API_DESCARGAR_DATOS, {
        params: {
          molino: molino,
          fecha_inicio: fecha_inicio,
          fecha_fin: fecha_fin,
        },
      });
      console.log("Respuesta:", res.data);
    } catch (error) {
      console.error("Error en la request:", error);
    }
  };

  return (
    <Grid size={{ xs: 6, lg: 3 }}>
      <Box sx={{ width: "100%", height: "100%" }}>
        <PaperBox>
          <Button variant="contained" onClick={hacerRequest} sx={{ mt: 2 }}>
            Descargar datos
          </Button>
        </PaperBox>
      </Box>
    </Grid>
  );
}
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

  // Estado para manjear el ajuste
  const [usarAjuste, setUsarAjuste] = useState(false);

  // Estado para manejar las fechas seleccionadas
  const [fechaInicio, setFechaInicio] = useState(null);
  const [fechaFin, setFechaFin] = useState(null);

  // Estado para manejra el ID del sensor
  // const { sensorId } = useParams(); // esto te da la ID desde la URL

  // Store
  const {
    dataGrafico,
    dataTempRpmVoltaje,
    isLoadingAPI,
    errorRequest,
    fetchData,
  } = useEntreFechas();

  // useEffect(() => {
  //   if (sensorId) {
  //     fetchInitialData(sensorId, selectedHours);
  //   }
  // }, [sensorId]); // agregamos selectedHours como dependencia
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
  };

  const handleDescargarDatos = async () => {
    try {
      const formato = "YYYY-MM-DD HH:mm:ss";
      const desdeStr = fechaInicio.format(formato);
      const hastaStr = fechaFin.format(formato);

      const res = await axios.get(API_DESCARGAR_DATOS, {
        params: {
          molino: sensorId,
          fecha_inicio: desdeStr,
          fecha_fin: hastaStr,
        },
        responseType: "blob", // 👈 importante para recibir el archivo
      });

      // 👇 Extraer filename del header Content-Disposition
      let filename = `mediciones ${desdeStr} a ${hastaStr}.txt`;
      const disposition = res.headers["content-disposition"];
      if (disposition) {
        const match = disposition.match(/filename="?([^"]+)"?/);
        if (match && match[1]) {
          filename = match[1];
        }
      }

      // Crear URL temporal y disparar descarga
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error en la request:", error);
    }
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
          {/* Para pantallas chicas, el grafico ocupa 100% del espacio horiz
           * Mientras que para pantallas grandes ocupa el 8/12
           */}
          <Grid size={{ xs: 12, lg: 12 }}>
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
                height: { xs: "80lvh", lg: "55dvh" },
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
                    usarAjuste={usarAjuste}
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

          {/* Semaforo. El semaforo se oculta si estamos en celular
           * Si estamos en pc se muestra en los ultimos 4/12
           * Si estamos en celular, no lo mostramos
           */}

          <Grid size={{ xs: 12, lg: 3 }}>
            <Box
              sx={{
                // esta liniita me dice de esconder o no segun si celu o pc

                width: "100%",
                // height: { lg: "30dvh" },
                height: "100%",
              }}
            >
              {/* le pasamos el isDesktop para cortar el polling */}
              <PaperBox>
                <SelectorFechas onBuscar={handleBuscarFechas} />
              </PaperBox>
            </Box>
          </Grid>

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
                />
              </PaperBox>
            </Box>
          </Grid>
          <Grid size={{ xs: 6, lg: 3 }}>
            <Box sx={{ width: "100%", height: "100%" }}>
              <PaperBox>
                {" "}
                <Button
                  variant="contained"
                  onClick={handleDescargarDatos}
                  sx={{ mt: 2 }}
                  disabled={
                    fechaInicio === null &&
                    fechaFin === null &&
                    sensorId === null
                  }
                >
                  Descargar datos
                </Button>
              </PaperBox>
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
