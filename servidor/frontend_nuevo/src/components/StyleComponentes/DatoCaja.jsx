import { Box, Typography } from "@mui/material";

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

export default DatoCaja;
