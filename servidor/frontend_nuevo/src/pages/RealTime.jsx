// Gráficos de los sensores a tiempo real
import { useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Box, Button, Grid } from "@mui/material";

import { useEffect, useRef } from "react";

import GraficoTiempoReal from "../components/GraphComponents/GraficoEcharts";
import BotonesHoras from "../components/GraphComponents/ConfigComponents/BotonesHoras";
import SliderTTTB from "../components/GraphComponents/ConfigComponents/SlidersEscalas";
import ConfigGrafico from "../components/GraphComponents/ConfigGrafico";

// Esto sería la pagina invocando al componente de grafico
const RealTimeChart = () => {
  const { sensorId } = useParams(); // esto te da la ID desde la URL

  const chartRef = useRef();

  const [selectedHours, setSelectedHours] = useState(1); // valor por defecto
  const [botonesDeshabilitados, setBotonesDeshabilitados] = useState(false);

  const [minTT, setMinTT] = useState(-30000);
  const [maxTT, setMaxTT] = useState(30000);
  const [minTB, setMinTB] = useState(-3000);
  const [maxTB, setMaxTB] = useState(3000);

  const handleChangeHoras = (valor) => {
    setSelectedHours(valor);
    setBotonesDeshabilitados(true); // desactivar hasta que el gráfico diga "listo"
  };

  const handleGraficoListo = () => {
    setBotonesDeshabilitados(false); // reactivar
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        // alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* <Button onClick={fetchInitialData} sx={{ mb: 2 }}>
        Consultar
      </Button> */}
      <Box sx={{ flexGrow: 1 }}>
        {/* 
          Explicación de como entiendo yo la grilla
          La grilla responde a si esta en celular o no
          Por como entiendo MUI usa un sistema de 12 "columnas virtuales"
          Es decir
          si vos queres que algo ocupe el 50% de la pantalla pones 6
          En este caso, la propiedad size={{}} toma varios bichitos
          xs <- cuanto queres que ocupe en small (pantallas chicas)
          md <- cuanto queres que ocupe en medium (pantallas medianas)

          Por lo tanto el size va a cambiar segun si estas en celular o comptuadora

          Por ejemplo
          Todo tiene xs:12 por lo que en celular todo esta encima
          del otro

          Por ahora la grilla (modo compu) es así
          70% GRAFICO | 30% SEMAFORO
          33% ... lo otro
          
          */}
        <Grid container spacing={2}>
          {/* FILA 1 */}
          <Grid size={{ xs: 12, md: 8 }}>
            {/* ocupa el 70% */}
            <Box sx={{ width: "100%", height: 400 }}>
              {/* acá ta el gráfico */}
              <GraficoTiempoReal
                sensorId={sensorId}
                max_hours={selectedHours}
                disabled={botonesDeshabilitados}
                minTT={minTT}
                maxTT={maxTT}
                minTB={minTB}
                maxTB={maxTB}
              />
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ width: "100%", height: 400 }}>
              {/* Semáforo (placeholder) */}
            </Box>
          </Grid>

          {/* 🟩 Fila 2 */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Box
              sx={{
                width: "100%",
                height: 500,
                //  bgcolor: "red"
              }}
            >
              <ConfigGrafico
                selected={selectedHours}
                onChange={setSelectedHours}
                onReady={handleGraficoListo}
                minTT={minTT}
                maxTT={maxTT}
                setMinTT={setMinTT}
                setMaxTT={setMaxTT}
                minTB={minTB}
                maxTB={maxTB}
                setMinTB={setMinTB}
                setMaxTB={setMaxTB}
              />
            </Box>
          </Grid>
          {/* <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ width: "100%", height: 400, bgcolor: "green" }}>
              Datos random no se (placeholder)
            </Box>
          </Grid> */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Box
              sx={{
                width: "100%",
                height: 400,
                //  bgcolor: "yellow"
              }}
            >
              {/* Panel de control (placeholder) */}
            </Box>
          </Grid>
          {/* <Grid item xs={12} md={3}>
              <Item>Item 6 (25%)</Item>
            </Grid> */}
        </Grid>
      </Box>
    </div>
  );
};

export default RealTimeChart;
