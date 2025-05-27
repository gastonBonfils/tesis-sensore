// CajaMolino.jsx
/**
 * Este componente represent la caja de selección de molino en Home, se le pasan los datos
 * y renderiza una cajita con 
 * - Nombre
- tt, tb
- descargas?
- temp, rpm
- Tema Color, hay dos opciones de como usar el color
  - que vaya de la mano con la función de porcentaje de semaforo (blanco a amarillo a rojo?)
  - que salte segun las alertas
- Alertas: capaz mostrar un (!) de un color segun la gravedad y cuando le pases la mano te diga
 */

import React from "react";
import { Box, Typography, Grid, Stack } from "@mui/material";
import { useNavigate } from "react-router-dom";

import { useTheme } from "@mui/material/styles";

import PaperBox from "../StyleComponentes/PaperBox";
import DatoCaja from "../StyleComponentes/DatoCaja";
import { COLOR_BUENO, COLOR_TORMENTA } from "../../utils/Colores";

const TextoDato = ({ texto, dato, color }) => {
  return (
    <Stack direction="row" spacing={1}>
      <Typography variant="body2" fontWeight="bold" color={color}>
        {texto}
      </Typography>
      <Typography variant="body2" fontWeight="bold">
        {dato}
      </Typography>
    </Stack>
  );
};

const CajaMolino = ({
  id,
  tiempo_tormenta,
  tiempo_bueno,
  descargas,
  temp_interna,
  rpm,
  hora_arranque,
  ultima_fecha_medida,
}) => {
  const theme = useTheme();

  // Desestructuramos los datos que nos pasan
  // const { id, tt, tb, descargas, temp, rpm, hora_arranque } = datos;

  const navigate = useNavigate();

  const clickCaja = () => {
    navigate(`/sensor/${id}`);
  };

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        cursor: "pointer",
        alignContent: "center",
        justifyContent: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        "&:hover": {
          opacity: 0.1,
        },

        // backgroundColor: theme.palette.background.paper,
      }}
      onClick={clickCaja}
    >
      {/* Titulo prinicpal i.e. nombre del molino */}
      <Typography variant="h5" align="center" gutterBottom>
        {`Sensor ${id}`}
      </Typography>
      <Grid
        container
        spacing={2}
        // sx={{
        //   justifyContent: "center",
        //   alignItems: "center",
        //   alignContent: "center",
        // }}
      >
        {/* Primera grilla que tiene datos de tt y tb */}
        <TextoDato
          texto={hora_arranque === null ? "Apagado" : "Hora de arranque: "}
          dato={hora_arranque}
          // color={COLOR_BUENO}
        />
        <Grid size={{ xs: 12, lg: 12 }}>
          <TextoDato
            texto="Tiempo Tormenta: "
            dato={tiempo_tormenta}
            color={COLOR_TORMENTA}
          />
        </Grid>
        <Grid size={{ xs: 12, lg: 12 }}>
          <TextoDato
            texto="Tiempo Bueno: "
            dato={tiempo_bueno}
            color={COLOR_BUENO}
          />
        </Grid>
        <Grid size={{ xs: 12, lg: 12 }}></Grid>
      </Grid>
    </Box>
  );
};

export default CajaMolino;
