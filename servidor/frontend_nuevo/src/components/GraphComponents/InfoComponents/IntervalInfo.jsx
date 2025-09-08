import { Box, Typography, Grid, Tooltip } from "@mui/material";

import DatoCaja from "../../StyleComponentes/DatoCaja";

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

  // const [minTb12, setMinTb12] = useState(null);
  // const [maxTb12, setMaxTb12] = useState(null);
  // const [minTb1, setMinTb1] = useState(null);
  // const [maxTb1, setMaxTb1] = useState(null);
  // const [minTb10, setMinTb10] = useState(null);
  // const [maxTb10, setMaxTb10] = useState(null);
  // tiempos buenos
  const minTb12 = dataInterval?.horas_12?.min_tb || [null, null];
  const maxTb12 = dataInterval?.horas_12?.max_tb || [null, null];
  const minTb1 = dataInterval?.hora_1?.min_tb || [null, null];
  const maxTb1 = dataInterval?.hora_1?.max_tb || [null, null];
  const minTb10 = dataInterval?.mins_10?.min_tb || [null, null];
  const maxTb10 = dataInterval?.mins_10?.max_tb || [null, null];

  // tiempos tormentas
  const minTt12 = dataInterval?.horas_12?.min_tt || [null, null];
  const maxTt12 = dataInterval?.horas_12?.max_tt || [null, null];
  const minTt1 = dataInterval?.hora_1?.min_tt || [null, null];
  const maxTt1 = dataInterval?.hora_1?.max_tt || [null, null];
  const minTt10 = dataInterval?.mins_10?.min_tt || [null, null];
  const maxTt10 = dataInterval?.mins_10?.max_tt || [null, null];

  // maximos. Para el max vemos si tt > tb
  const max10Mins = maxTt10[0] > maxTb10[0] ? maxTt10 : maxTb10;
  const max1Hora = maxTt1[0] > maxTb1[0] ? maxTt1 : maxTb1;
  const max12Horas = maxTt12[0] > maxTb12[0] ? maxTt12 : maxTb12;

  // minimos. Si tb < 3000 entonces siempre tb
  // const min10Mins = minTt10[0] < minTb10[0] ? minTt10 : minTb10;
  const min10Mins = minTb10;
  const min1Hora = minTb1;
  const min12Horas = minTb12;

  return (
    <Box>
      <DatosMinMax
        label="Últimos 10 min"
        maxVal={max10Mins}
        minVal={min10Mins}
      />
      <DatosMinMax label="Última hora" maxVal={max1Hora} minVal={min1Hora} />
      <DatosMinMax
        label="Últimas 12 horas"
        maxVal={max12Horas}
        minVal={min12Horas}
      />
    </Box>
  );
};

export default IntervalInfo;
