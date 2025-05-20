// import { Box, Paper } from "@mui/material";
import { Paper } from "@mui/material";
import PaperBox from "../../StyleComponentes/PaperBox";

import { Box, Typography, Grid } from "@mui/material";

const DatoCaja = ({ valor }) => (
  <Box
    px={2}
    py={1}
    bgcolor="background.paper"
    borderRadius={1}
    boxShadow={3}
    minWidth={60}
    textAlign="center"
  >
    <Typography fontWeight="bold">{valor}</Typography>
  </Box>
);

const DatosMinMax = ({ label, maxVal, minVal }) => (
  <Box mb={2}>
    <Typography align="center" fontWeight="bold" gutterBottom>
      {label}
    </Typography>
    <Grid container alignItems="center" justifyContent="center" spacing={2}>
      <Grid item>
        <Typography fontWeight="bold">Max</Typography>
      </Grid>
      <Grid item>
        <DatoCaja valor={maxVal} />
      </Grid>
      <Grid item>
        <DatoCaja valor={minVal} />
      </Grid>
      <Grid item>
        <Typography fontWeight="bold">Min</Typography>
      </Grid>
    </Grid>
  </Box>
);

const IntervalInfo = () => {
  return (
    <PaperBox>
      <Box>
        <DatosMinMax label="Last 10 min" maxVal="-0.020" minVal="-0.050" />
        <DatosMinMax label="Last hour" maxVal="0.240" minVal="-0.100" />
        <DatosMinMax label="From midnight" maxVal="0.780" minVal="-0.700" />
      </Box>
    </PaperBox>
  );
};

export default IntervalInfo;
