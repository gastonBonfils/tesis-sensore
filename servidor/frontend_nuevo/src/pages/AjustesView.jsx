import SuperCaja from "../components/StyleComponentes/SuperCaja";
import PaperBox from "../components/StyleComponentes/PaperBox";
import { useState } from "react";
import { Box, TextField, Typography, Button, Tabs, Tab } from "@mui/material";
import PropTypes from "prop-types";

import AjustesDialog from "../components/AjustesComponents/UploadDialog";

import CajaFuncCond from "../components/AjustesLibresComponents/CajaFuncionCondificon";

import GraficoAjustesLibres from "../components/AjustesLibresComponents/GraficoAjustesLibres";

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
  const handleCambioTab = (event, newValue) => {
    setSelectedTab(newValue);
  };
  //datos de cada tab
  // de campo
  const [casosTormenta, setCasosTormenta] = useState([]);
  const [casosBueno, setCasosBueno] = useState([]);

  // fuera del return
  const jsonResultado = {
    // de campo
  };

  const [dialogOpen, setDialogOpen] = useState(false);
  const handleSubirAjustes = () => {
    setDialogOpen(true);
  };

  const handleCerrarDialog = () => {
    setDialogOpen(false);
  };

  // funciones comunes
  const handleChange = (setState, index, newData) => {
    setState((prev) => prev.map((item, i) => (i === index ? newData : item)));
  };

  const handleRemove = (setState, index) => {
    setState((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAdd = (setState) => {
    setState((prev) => [...prev, { expression: "", condition: "" }]);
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
          {/* tormenta */}
          <PaperBox
            sx={{
              width: "80%",
              mx: "auto", // centra horizontalmente
              mt: 2,
              p: 2,
              display: "flex",
              flexDirection: "column",
              gap: 3, // espacio mayor entre los items
            }}
          >
            {/* Botón centrado y sólido */}
            <Box sx={{ display: "flex", justifyContent: "center" }}>
              <Button
                variant="contained" // botón sólido
                color="primary"
                onClick={() => handleAdd(setCasosTormenta)}
              >
                Agregar caso
              </Button>
            </Box>
            {casosTormenta.map((c, i) => (
              <CajaFuncCond
                key={i}
                index={i}
                data={c}
                onChange={(i, newData) =>
                  handleChange(setCasosTormenta, i, newData)
                }
                onRemove={(i) => handleRemove(setCasosTormenta, i)}
              />
            ))}
          </PaperBox>

          {/* GRAFICO TORMENTA */}
          {/* <PaperBox>
            <GraficoAjustesLibres

          />
          </PaperBox> */}
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6">Casos Tormenta actuales:</Typography>
            <pre>{JSON.stringify(casosTormenta, null, 2)}</pre>
          </Box>
        </CustomTabPanel>

        <CustomTabPanel value={selectedTab} index={1}>
          {/* bueno */}
          <PaperBox
            sx={{
              width: "80%",
              mx: "auto", // centra horizontalmente
              mt: 2,
              p: 2,
              display: "flex",
              flexDirection: "column",
              gap: 3, // espacio mayor entre los items
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
              }}
            >
              <Button
                variant="contained" // botón sólido
                color="primary"
                onClick={() => handleAdd(setCasosBueno)}
              >
                Agregar caso
              </Button>
            </Box>
            {casosBueno.map((c, i) => (
              <CajaFuncCond
                key={i}
                index={i}
                data={c}
                onChange={(i, newData) =>
                  handleChange(setCasosBueno, i, newData)
                }
                onRemove={(i) => handleRemove(setCasosBueno, i)}
              />
            ))}
          </PaperBox>
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6">Casos Bueno actuales:</Typography>
            <pre>{JSON.stringify(casosBueno, null, 2)}</pre>
          </Box>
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
