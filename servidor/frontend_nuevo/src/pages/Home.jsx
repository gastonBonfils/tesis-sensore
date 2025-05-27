// Pagina principal donde empieza el usuario
// src/pages/Home.jsx
import { useEffect, useState } from "react";
import { Button, Box, Grid, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import CajaMolino from "../components/HomeComponents/CajaMolino";
import PaperBox from "../components/StyleComponentes/PaperBox";

import { API_DASHBOARD } from "../utils/ApiTypes";
import axios from "axios";

// Esta página consiste en elegir el sensor a ver
const Home = () => {
  // const navigate = useNavigate();

  const [listaDatos, setListaDatos] = useState([]); // Estado para almacenar los datos de los molinos

  useEffect(() => {
    const fetchDatos = async () => {
      try {
        console.log(`Polling de dashboard...`);
        const response = await axios.get(API_DASHBOARD, {
          params: {
            last_hours: 12,
          },
        });

        const nuevosDatos = response.data;

        console.log("Datos de dashboards recibidos:", nuevosDatos);

        // Actualizamos el estado con los nuevos datos
        setListaDatos(nuevosDatos);
      } catch (error) {
        console.error("Error en el polling:", error);
        // setErrorRequest(true);
      }
    };

    // Llamamos a la función inmediatamente al montar
    fetchDatos();

    // Luego hacemos polling cada 15 segundos
    const interval = setInterval(fetchDatos, 30000);

    return () => clearInterval(interval); // Limpiamos el intervalo al desmontar
  }, []);

  return (
    <Box
      sx={{
        height: "100vh", // ocupa toda la pantalla
        display: "flex",
        flexDirection: "column",
        // justifyContent: "center", // centra verticalmente
        // alignItems: "center", // centra horizontalmente
        textAlign: "center", // opcional: centra el texto
        px: 2, // opcional: padding horizontal para que no choque con los bordes
      }}
    >
      <Grid container spacing={2}>
        {listaDatos.map((item, index) => (
          <Grid size={{ xs: 6, lg: 6 }} key={index}>
            <PaperBox
              sx={{
                "&:hover": {
                  opacity: 0.8,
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
    </Box>
  );
};

export default Home;
