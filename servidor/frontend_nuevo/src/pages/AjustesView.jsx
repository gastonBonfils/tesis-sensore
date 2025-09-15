import SuperCaja from "../components/StyleComponentes/SuperCaja";
import PaperBox from "../components/StyleComponentes/PaperBox";
import { useState } from "react";
import { Box, TextField, Typography, Button, Tabs, Tab } from "@mui/material";
import PropTypes from "prop-types";

import AjusteGrande from "../components/AjustesComponents/ProcesadorAjuste";

import AjustesDialog from "../components/AjustesComponents/UploadDialog";

// formatea los datos para que sean compatibles con el backend
const formatear = (datos) =>
  (datos || [])
    .filter(
      (item) =>
        item &&
        item.rango &&
        item.rango.desde != null &&
        item.rango.hasta != null &&
        Array.isArray(item.coeficientes)
    )
    .map((item) => ({
      rango: [parseFloat(item.rango.desde), parseFloat(item.rango.hasta)],
      parametros: item.coeficientes.map(parseFloat),
    }));
const formatearLineal = (item) =>
  item && Array.isArray(item.coeficientes)
    ? { parametros: item.coeficientes.map(parseFloat) }
    : null;

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      hidden={value !== index}
      style={{ display: value === index ? "block" : "none" }}
      {...other}
    >
      <Box sx={{ p: 3 }}>{children}</Box>
    </div>
  );
}
CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const AjustesView = () => {
  const [selectedTab, setSelectedTab] = useState(0);

  //datos de cada tab
  // de campo
  const [datosTormenta, setDatosTormenta] = useState([]);
  const [datosBueno, setDatosBueno] = useState([]);

  // lineales
  const [linealTormenta, setLinealTormenta] = useState([]);
  const [linealBueno, setLinealBueno] = useState([]);

  // fuera del return
  const jsonResultado = {
    // de campo
    ajuste_canal_tormenta: formatear(datosTormenta || []),
    ajuste_canal_tiempo_bueno: formatear(datosBueno || []),
    // lineales
    ajuste_lineal_canal_tormenta: formatearLineal(linealTormenta || []),
    ajuste_lineal_canal_tiempo_bueno: formatearLineal(linealBueno || []),
  };

  const handleCambioTab = (event, newValue) => {
    setSelectedTab(newValue);
  };

  const [dialogOpen, setDialogOpen] = useState(false);
  const handleSubirAjustes = () => {
    setDialogOpen(true);
  };

  const handleCerrarDialog = () => {
    setDialogOpen(false);
  };

  return (
    <SuperCaja>
      <Box sx={{ width: "100%" }}>
        <PaperBox sx={{ borderBottom: 1, borderColor: "divider" }}>
          <Tabs
            value={selectedTab}
            onChange={handleCambioTab}
            // aria-label="basic tabs example"
          >
            <Tab label="Ajuste Tiempo Tormenta" {...a11yProps(0)} />
            <Tab label="Ajuste Tiempo Bueno" {...a11yProps(1)} />
            <Tab label="Subir ajustes" {...a11yProps(2)} />
          </Tabs>
        </PaperBox>
        <CustomTabPanel value={selectedTab} index={0}>
          {/* tiempo tormenta */}
          <AjusteGrande
            datosTotales={datosTormenta}
            setDatosTotales={setDatosTormenta}
            datosLineal={linealTormenta}
            setLineal={setLinealTormenta}
            tipo="tt"
          />
          {/* para debugeart, despues borrar */}
          {/* <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle1">Raw lieanTormenta:</Typography>
            <pre>{JSON.stringify(linealTormenta, null, 2)}</pre>
          </Box> */}
        </CustomTabPanel>
        {/*  */}
        <CustomTabPanel value={selectedTab} index={1}>
          {/* tiempo bueno */}
          <AjusteGrande
            datosTotales={datosBueno}
            setDatosTotales={setDatosBueno}
            datosLineal={linealBueno}
            setLineal={setLinealBueno}
            tipo="tb"
          />
          {/* <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle1">Raw linealBueno:</Typography>
            <pre>{JSON.stringify(linealBueno, null, 2)}</pre>
          </Box> */}
        </CustomTabPanel>

        <CustomTabPanel value={selectedTab} index={2}>
          <Box
            sx={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
            }}
          >
            {/* aca vemos los datos crudos de cada tab*/}
            {/* Botón para subir ajustes */}
            <Button
              variant="contained"
              color="primary"
              onClick={handleSubirAjustes}
              sx={{ mb: 2 }}
            >
              Subir ajustes
            </Button>

            <AjustesDialog
              open={dialogOpen}
              onClose={handleCerrarDialog}
              jsonData={jsonResultado}
            />

            <Box sx={{ width: "100%" }}>
              <Typography variant="h6" gutterBottom>
                Resultado formateado:
              </Typography>
              <pre>{JSON.stringify(jsonResultado, null, 2)}</pre>
            </Box>
          </Box>
        </CustomTabPanel>
      </Box>
    </SuperCaja>
  );
};

export default AjustesView;
