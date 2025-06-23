import { useEffect, useState } from "react";
import axios from "axios";

import { Box, Typography, Tooltip } from "@mui/material";

import DatoCaja from "../../StyleComponentes/DatoCaja";
import { API_CONTROl } from "../../../utils/ApiTypes";
import { data } from "react-router-dom";

/** ControlInfo.jsx
 * Esto sería el bichito que muestra la información de control
 * Al momento de escribir esto (penultimo dia de mayo 2025) solo muestra
 * hora de arranque.
 * La logica de los errores es algo a trabajar mejor en el futuro
 * Por lo que por ahora queda simplon
 */

const msToLejible = (tiempo_ms) => {
  const segundosTotales = Math.floor(tiempo_ms / 1000);

  const dias = Math.floor(segundosTotales / (24 * 60 * 60));
  const horas = Math.floor((segundosTotales % (24 * 60 * 60)) / (60 * 60));
  const minutos = Math.floor((segundosTotales % (60 * 60)) / 60);

  const stringDias = dias > 0 ? `${dias} días, ` : "";
  const stringHoras = horas > 0 ? `${horas}hs, ` : "";
  const stringMinutos = minutos > 0 ? `${minutos} mins` : "<1 min";
  // el caso de que sean solo segundos es para poner <1 minuto

  return `${stringDias}${stringHoras}${stringMinutos}`;
};

const ApagadoComponent = ({ horaUltimoDato }) => {
  // const ultima_formateado = new Date(horaUltimoDato);
  // const ahora = new Date();
  // const diff = ahora - ultima_formateado;

  return (
    <Tooltip title={horaUltimoDato} arrow>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Typography fontWeight="bold" variant="h6">
          Ultimo dato
        </Typography>
        <DatoCaja valor={horaUltimoDato} />
      </Box>
    </Tooltip>
  );
};

const PrendidoComponent = ({ horaArranque }) => {
  const arranque_formateado = new Date(horaArranque);
  const ahora = new Date();
  const diff = ahora - arranque_formateado;

  return (
    <Tooltip title={horaArranque} arrow>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Typography fontWeight="bold" variant="h6">
          Uptime
        </Typography>
        <DatoCaja valor={msToLejible(diff)} />
      </Box>
    </Tooltip>
  );
};

const ControlInfo = ({ sensorId, dataControl }) => {
  const API_CONTROl_ID = `${API_CONTROl}/${sensorId}`;

  const horaArranque = dataControl?.hora_arranque;
  const ultimoDato = dataControl?.ultima_fecha_recibida;

  return (
    <Box>
      {horaArranque === null ? (
        <ApagadoComponent horaUltimoDato={ultimoDato} />
      ) : (
        <PrendidoComponent horaArranque={horaArranque} />
      )}

      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Typography fontWeight="bold" variant="h6">
          {/* Alertas y controles.... */}
        </Typography>
      </Box>
    </Box>
  );
};

export default ControlInfo;
