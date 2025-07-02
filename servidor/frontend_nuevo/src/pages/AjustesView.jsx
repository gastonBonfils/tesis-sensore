import Polinomio from "../components/AjustesComponents/Polinomio";
import SuperCaja from "../components/StyleComponentes/SuperCaja";
import PaperBox from "../components/StyleComponentes/PaperBox";
import { useState } from "react";
import { Box, TextField, Typography, Button, Tabs, Tab } from "@mui/material";
import PropTypes from "prop-types";

import VariosPolinomios from "../components/AjustesComponents/VariosPolinomios";
import { procesarPolinomios } from "../components/AjustesComponents/ProcesarPolinomios";
import AjusteGrande from "../components/AjustesComponents/ProcesadorAjuste";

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
  const [datosTormenta, setDatosTormenta] = useState([]);
  const [datosBueno, setDatosBueno] = useState([]);
  const [offsetTormenta, setOffsetTormenta] = useState([]);
  const [offsetBueno, setOffsetBueno] = useState([]);

  const handleCambioTab = (event, newValue) => {
    setSelectedTab(newValue);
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
            <Tab label="Offset Temp Tormenta" {...a11yProps(2)} />
            <Tab label="Offset Temp Bueno" {...a11yProps(3)} />
            <Tab label="Chequeo" {...a11yProps(4)} />
          </Tabs>
        </PaperBox>
        <CustomTabPanel value={selectedTab} index={0}>
          {/* tiempo tormenta */}
          <AjusteGrande
            datosTotales={datosTormenta}
            setDatosTotales={setDatosTormenta}
            tipo="tt"
          />
        </CustomTabPanel>
        <CustomTabPanel value={selectedTab} index={1}>
          {/* tiempo bueno */}
          <AjusteGrande
            datosTotales={datosBueno}
            setDatosTotales={setDatosBueno}
            tipo="tb"
          />
        </CustomTabPanel>
        <CustomTabPanel value={selectedTab} index={2}>
          {/* offset temperatura tormenta */}
          <AjusteGrande
            datosTotales={offsetTormenta}
            setDatosTotales={setOffsetTormenta}
            tipo="temp_tt"
          />
        </CustomTabPanel>
        <CustomTabPanel value={selectedTab} index={3}>
          {/* offset temperatura bueno */}
          <AjusteGrande
            datosTotales={offsetBueno}
            setDatosTotales={setOffsetBueno}
            tipo="temp_tb"
          />
        </CustomTabPanel>
        <CustomTabPanel value={selectedTab} index={4}>
          <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
            {/* aca vemos los datos crudos de cada tab*/}
            <Box sx={{ width: "100%" }}>
              <Typography variant="h6" gutterBottom>
                Resultado formateado:
              </Typography>
              <pre>
                {JSON.stringify(
                  {
                    ajuste_temperatura_tormenta: formatear(
                      offsetTormenta || []
                    ),
                    ajuste_temperatura_tiempo_bueno: formatear(
                      offsetBueno || []
                    ),
                    ajuste_canal_tormenta: formatear(datosTormenta || []),
                    ajuste_canal_tiempo_bueno: formatear(datosBueno || []),
                  },
                  null,
                  2
                )}
              </pre>
            </Box>
          </Box>
        </CustomTabPanel>
      </Box>
    </SuperCaja>
  );
};

export default AjustesView;
