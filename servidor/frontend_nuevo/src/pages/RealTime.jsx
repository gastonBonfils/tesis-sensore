// Gráficos de los sensores a tiempo real
import { useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Box, Button, Grid } from "@mui/material";

import { API_ENDPOINT_HOURS } from "../utils/ApiTypes";
import CamposAjustadosChart from "../components/GraphComponents/BasicGraph";
import Semaforos from "../components/GraphComponents/Semaforos"; // Asumiendo que este es tu componente
import PanelDeControl from "../components/GraphComponents/ControlPanel";
import { useEffect } from "react";

// const API_URL = "http://200.16.17.18:8000/mediciones/fecha/3"; // 🔹 Cambia esto por la URL real de tu API
// const API_URL = 'https://sensores-lrsr.duckdns.org/mediciones/fechas/1?hora_inicio=2025-03-11T18%3A00%3A00&hora_fin=2025-03-11T18%3A10%3A00';

// Esto sería la pagina invocando al componente de grafico
const RealTimeChart = () => {
  const { sensorId } = useParams(); // esto te da la ID desde la URL

  // Data es el bicho que tiene toda la data de la request
  // SI por ejemplo pido 1hs de datos entonces haciendo
  // data.tiempo_tormenta tengo esos datos
  // creo
  const [data, setData] = useState([]);

  // 🔹 Función para obtener datos de la API
  const [isLoading, setIsLoading] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API_ENDPOINT_HOURS}/${sensorId}`, {
        params: {
          last_hours: 1,
        },
      });
      setData(response.data);
    } catch (error) {
      console.error("Error obteniendo datos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData(); // primer fetch al montar

    // const intervalId = setInterval(() => {
    //   fetchData();
    // }, 5000); // cada 30 segundos

    // return () => clearInterval(intervalId); // limpieza del intervalo si se desmonta el componente
  }, []);

  // switches del panel de control
  const [switches, setSwitches] = useState({
    ajustar: true,
    temperatura: true,
    signo: false,
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        // alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Button onClick={fetchData} sx={{ mb: 2 }}>
        Consultar
      </Button>

      {data.length === 0 ? (
        <div>Loading...</div>
      ) : (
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
                <CamposAjustadosChart data={data} switches={switches} />
              </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ width: "100%", height: 400, bgcolor: "blue" }}>
                Semáforo (placeholder)
              </Box>
            </Grid>

            {/* 🟩 Fila 2 */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ width: "100%", height: 400, bgcolor: "red" }}>
                Temperatura y RPM (placeholder)
              </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ width: "100%", height: 400, bgcolor: "green" }}>
                Datos random no se (placeholder)
              </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box
                sx={{
                  width: "100%",
                  height: 400,
                  //  bgcolor: "yellow"
                }}
              >
                {/* Panel de control (placeholder) */}
                <PanelDeControl switches={switches} setSwitches={setSwitches} />
              </Box>
            </Grid>
            {/* <Grid item xs={12} md={3}>
              <Item>Item 6 (25%)</Item>
            </Grid> */}
          </Grid>
        </Box>
      )}
    </div>
  );
};

export default RealTimeChart;
