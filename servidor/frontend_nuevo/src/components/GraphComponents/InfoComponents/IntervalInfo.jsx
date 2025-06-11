import { useEffect, useState } from "react";

import axios from "axios";

import { Box, Typography, Grid, Tooltip } from "@mui/material";

import DatoCaja from "../../StyleComponentes/DatoCaja";

import { API_ENDPOINT_MAXMIN } from "../../../utils/ApiTypes";

/** IntervalInfo.jsx
 * Devuelve los datos de intervalo
 * Habria que reordenar esto
 */

const DatosMinMax = ({ label, maxVal, minVal }) => (
  <Box mb={2}>
    <Typography align="center" fontWeight="bold" gutterBottom>
      {label}
    </Typography>
    <Grid container alignItems="center" justifyContent="center" spacing={2}>
      <Grid>
        <Typography fontWeight="bold">Max</Typography>
      </Grid>
      <Tooltip title={maxVal[1]} arrow>
        <Grid>
          <DatoCaja valor={maxVal[0] !== null ? Math.round(maxVal[0]) : null} />
        </Grid>
      </Tooltip>
      <Tooltip title={minVal[1]} arrow>
        <Grid>
          <DatoCaja valor={minVal[0] !== null ? Math.round(minVal[0]) : null} />
        </Grid>
      </Tooltip>
      <Grid>
        <Typography fontWeight="bold">Min</Typography>
      </Grid>
    </Grid>
  </Box>
);

const IntervalInfo = ({ dataInterval, isLoadingAPI, sensorId }) => {
  // if (!visible) {
  //   // Esto es para el caso que estemos en celular
  //   // Hacer esto evita el polling y el renderizado
  //   return null;
  // }
  console.log("IntervalInfo.jsx", dataInterval);

  // const API_MAXMIN_ID = `${API_ENDPOINT_MAXMIN}/${sensorId}`;

  // const [minTb12, setMinTb12] = useState(null);
  // const [maxTb12, setMaxTb12] = useState(null);
  // const [minTb1, setMinTb1] = useState(null);
  // const [maxTb1, setMaxTb1] = useState(null);
  // const [minTb10, setMinTb10] = useState(null);
  // const [maxTb10, setMaxTb10] = useState(null);

  const minTb12 = dataInterval?.horas_12?.min_tb || [null, null];
  const maxTb12 = dataInterval?.horas_12?.max_tb || [null, null];
  const minTb1 = dataInterval?.hora_1?.min_tb || [null, null];
  const maxTb1 = dataInterval?.hora_1?.max_tb || [null, null];
  const minTb10 = dataInterval?.mins_10?.min_tb || [null, null];
  const maxTb10 = dataInterval?.mins_10?.max_tb || [null, null];

  return (
    <Box>
      <DatosMinMax label="Últimos 10 min" maxVal={maxTb10} minVal={minTb10} />
      <DatosMinMax label="Última hora" maxVal={maxTb1} minVal={minTb1} />
      <DatosMinMax label="Últimas 12 horas" maxVal={maxTb12} minVal={minTb12} />
    </Box>
  );
};

export default IntervalInfo;
