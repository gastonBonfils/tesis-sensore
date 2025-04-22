// Gráficos de los sensores a tiempo real
import { useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Box, Button, Grid } from "@mui/material";

import { API_ENDPOINT_HOURS, API_ENDPOINT_DESDE } from "../utils/ApiTypes";
import CamposAjustadosChart from "../components/GraphComponents/BasicGraph";
import SuperChart from "../components/GraphComponents/BasicGraphRefactor";
import Semaforos from "../components/GraphComponents/Semaforos";
import PanelDeControl from "../components/GraphComponents/ControlPanel";
import NewChart from "../components/GraphComponents/GraphHighCharts";
import OtroRefactor from "../components/GraphComponents/OtroRefactor";
import { useEffect, useRef } from "react";

// const API_URL = "http://200.16.17.18:8000/mediciones/fecha/3"; // 🔹 Cambia esto por la URL real de tu API
// const API_URL = 'https://sensores-lrsr.duckdns.org/mediciones/fechas/1?hora_inicio=2025-03-11T18%3A00%3A00&hora_fin=2025-03-11T18%3A10%3A00';

// Esto sería la pagina invocando al componente de grafico
const RealTimeChart = () => {
  const { sensorId } = useParams(); // esto te da la ID desde la URL

  // // Data es el bicho que tiene toda la data de la request
  // // SI por ejemplo pido 1hs de datos entonces haciendo
  // // data.tiempo_tormenta tengo esos datos
  // // creo
  // // const [data, setData] = useState([]);
  // // const [initialData, setInitialData] = useState([]);

  // // 🔹 Función para obtener datos de la API
  // const [isLoading, setIsLoading] = useState(false);

  // // Referencia para guardar el último timestamp
  // const lastTimestampRef = useRef(null);

  // const API_SENSOR_HOURS = `${API_ENDPOINT_HOURS}/${sensorId}`;
  // const API_SENSOR_DESDE = `${API_ENDPOINT_DESDE}/${sensorId}`;

  // useEffect(() => {
  //   // hago un fetch inicial de los datos con el endpoint de última hora
  //   const fetchInitialData = async (hours) => {
  //     setIsLoading(true);
  //     try {
  //       const response = await axios.get(API_SENSOR_HOURS, {
  //         params: {
  //           last_hours: hours,
  //         },
  //       });
  //       // uso una variable de datos iniciales por las dudis
  //       const initialData = response.data;
  //       setData(initialData);

  //       // Guardo la última fecha medida
  //       if (initialData.length > 0) {
  //         const lastTimestamp =
  //           initialData[initialData.length - 1].fecha_medida; // Ajusta según tu API
  //         lastTimestampRef.current = lastTimestamp;
  //         console.log(lastTimestamp);
  //       }
  //     } catch (error) {
  //       console.error("Error obteniendo datos:", error);
  //     } finally {
  //       setIsLoading(false);
  //     }
  //   };
  //   fetchInitialData(1);
  //   // sensorId en dependencia para los cambios de pagina creo
  // }, [sensorId]);

  // // 🔹 Obtener datos nuevos cada 5 segundos
  // useEffect(() => {
  //   const interval = setInterval(async () => {
  //     try {
  //       console.log("Última hora ", lastTimestampRef.current);
  //       // esto por ahora lo comento porque todavía no está andando la api de "desde"
  //       const response = await axios.get(API_SENSOR_DESDE, {
  //         params: {
  //           // Usar el último timestamp para obtener solo datos nuevos
  //           hora_inicio: lastTimestampRef.current,
  //         },
  //       });

  //       const newData = response.data;
  //       console.log("Nuevos datos: ", newData);
  //       if (newData.length > 0) {
  //         // Actualizar el estado con los nuevos datos
  //         setData((prev) => [...prev, ...newData]);

  //         // Actualizar el último timestamp
  //         lastTimestampRef.current = newData[newData.length - 1].fecha_medida; // Ajusta según tu API
  //       }
  //     } catch (error) {
  //       console.error("Error actualizando datos:", error);
  //     }
  //   }, 5000); // 5 segundos

  //   return () => clearInterval(interval);
  // }, [sensorId]);

  // switches del panel de control
  const [switches, setSwitches] = useState({
    ajustar: true,
    temperatura: true,
    signo: false,
  });

  const chartRef = useRef();
  const handleTimeRangeChange = (minutes) => {
    chartRef.current?.changeShownData(minutes);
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
              {/* le paso los datos actuales y los switches del panel de control */}
              {/* <CamposAjustadosChart sensorId={sensorId} switches={switches} /> */}
              {/* <NewChart sensorId={sensorId} /> */}
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ width: "100%", height: 400, bgcolor: "blue" }}>
              Semáforo (placeholder)
            </Box>
          </Grid>

          {/* 🟩 Fila 2 */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Box
              sx={{
                width: "100%",
                height: 400,
                //  bgcolor: "red"
              }}
            >
              {/* Temperatura y RPM (placeholder) */}
              <OtroRefactor
                sensorId={sensorId}
                // switches={switches}
                // ref={chartRef}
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
              <PanelDeControl
                switches={switches}
                setSwitches={setSwitches}
                onTimeRangeChange={handleTimeRangeChange}
              />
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
