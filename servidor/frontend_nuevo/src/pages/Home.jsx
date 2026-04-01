// Pagina principal donde empieza el usuario
// src/pages/Home.jsx
import { useEffect, useState } from "react";
import {
  Button,
  Box,
  Grid,
  Typography,
  CircularProgress,
  useTheme,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import CajaMolino from "../components/HomeComponents/CajaMolino";
import PaperBox from "../components/StyleComponentes/PaperBox";
// import TopBar from "../components/SidebarComponents/TopBar";

import SuperCaja from "../components/StyleComponentes/SuperCaja";

import { API_DASHBOARD } from "../utils/ApiTypes";
import axios from "axios";

const LoadingComponent = () => {
  return (
    <Box>
      <PaperBox
        sx={{
          display: "flex",
          alignContent: "center",
          justifyContent: "center",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Typography variant="h5">Obteniendo sensores activos...</Typography>
        <CircularProgress />
      </PaperBox>
    </Box>
  );
};

const ErrorComponent = () => {
  return (
    <Box sx={{ display: "flex" }}>
      <PaperBox>
        <Typography variant="h5"> Hubo un error en la request</Typography>
      </PaperBox>
    </Box>
  );
};

const EmptyDataComponent = () => {
  return (
    <Box sx={{ display: "flex" }}>
      <PaperBox>
        <Typography variant="h5">No se encontraron sensores activos</Typography>
      </PaperBox>
    </Box>
  );
};

// Esta página consiste en elegir el sensor a ver
const Home = () => {
  /**
   * Casos de error (o mejor dicho, estados tipo maquina de estados)
   * - Primer fetch de datos: isLoading == true y lista == []
   *    - Mostrar "Cargando datos..." -> isLoading == false y lista == []
   *    - En el proximo fetch se "repite" este ciclo
   * - Segundo fetch y tengo datos: isLoading == true y lista != []
   *    - Mantengo los datos mostrados
   * - Error en el fetch
   *    - Muestro error y reintento en polling time
   */
  const theme = useTheme();

  // Estado para almacenar los datos de los molinos

  const [listaDatos, setListaDatos] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [errorRequest, setErrorRequest] = useState(false);

  useEffect(() => {
    const fetchDatos = async () => {
      try {
        console.log(`Dashboard> Polling de dashboard...`);
        const response = await axios.get(API_DASHBOARD, {
          params: {
            last_hours: 12,
          },
        });

        const nuevosDatos = response.data;

        console.log("Dashboard> Datos de dashboards recibidos:", nuevosDatos);

        // Actualizamos el estado con los nuevos datos
        setListaDatos(nuevosDatos);
      } catch (error) {
        console.error("Dashboard> Error en el polling:", error);
        setErrorRequest(true);
      }
      setIsLoading(false);
    };

    // Llamamos a la función inmediatamente al montar
    fetchDatos();

    // Luego hacemos polling cada 15 segundos
    const interval = setInterval(fetchDatos, 30000);

    return () => clearInterval(interval); // Limpiamos el intervalo al desmontar
  }, []);

  // if (isLoading && listaDatos.length === 0) {
  //   return <LoadingComponent />;
  // }
  return (
    // Caja que contiene todo

    <SuperCaja>
      {/* Caja para configurar la grilla en general */}
      <Box sx={{ px: 2, flex: 1 }}>
        {isLoading && listaDatos.length === 0 ? (
          <LoadingComponent />
        ) : errorRequest ? (
          <ErrorComponent />
        ) : !isLoading && listaDatos.length === 0 ? (
          <EmptyDataComponent />
        ) : (
          <Grid container spacing={2}>
            {listaDatos.map((item, index) => (
              <Grid size={{ xs: 12, lg: 6 }} key={index}>
                <PaperBox
                  sx={{
                    "&:hover": {
                      opacity: 0.9,
                    },
                  }}
                >
                  <CajaMolino
                    id={item.molino_id}
                    tiempo_tormenta={item.tiempo_tormenta_ajustado}
                    tiempo_bueno={item.tiempo_bueno_ajustado}
                    descargas={item.canal_descargas}
                    temp_interna={item.temp_interna}
                    rpm={item.rpm}
                    hora_arranque={item.hora_arranque}
                    ultima_fecha_medida={item.ultima_fecha_medida}
                  />
                </PaperBox>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </SuperCaja>
  );
};

export default Home;
