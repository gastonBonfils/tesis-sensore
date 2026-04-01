import SuperCaja from "../components/StyleComponentes/SuperCaja";
import PaperBox from "../components/StyleComponentes/PaperBox";
import { useState } from "react";
import { Box, TextField, Typography, Button, Tabs, Tab } from "@mui/material";
import PropTypes from "prop-types";
import axios from "axios";

import AjustesDialog from "../components/AjustesLibresComponents/UploadDialog";

import CajaFuncCond from "../components/AjustesLibresComponents/CajaFuncionCondificon";

import GraficoAjustesLibres from "../components/AjustesLibresComponents/GraficoAjustesLibres";
import { GraficoAjustesMemo } from "../components/AjustesLibresComponents/GraficoAjustesLibres";
import { API_PEDIR_DATOS_PRUEBA } from "../utils/ApiTypes";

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

  // ticks
  const [validacionesTormenta, setValidacionesTormenta] = useState([]);
  const [validacionesBueno, setValidacionesBueno] = useState([]);

  const [todoTormentaValido, setTodoTormentaValido] = useState(false);
  const [todoBuenoValido, setTodoBuenoValido] = useState(false);

  //datos del grafico
  const [graficoTormentaData, setGraficoTormentaData] = useState(null);
  const [graficoBuenoData, setGraficoBuenoData] = useState(null);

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

  const handleRemove = (setState, setValidaciones, index) => {
    setState((prev) => prev.filter((_, i) => i !== index));
    setValidaciones((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAdd = (setState, setValidaciones, setTodoValidado) => {
    setState((prev) => [...prev, { expression: "", condition: "" }]);
    setValidaciones((prev) => [
      ...prev,
      { validExpression: false, validCondition: false },
    ]);
    setTodoValidado(false);
  };

  const handleValidChange = (
    setValidaciones,
    index,
    newValidData,
    setTodoValido,
  ) => {
    setValidaciones((prev) => {
      const newArray = [...prev];
      newArray[index] = { ...newArray[index], ...newValidData };

      // Verificamos si todas las condiciones y expresiones son válidas
      const allValid = newArray.every(
        (v) => v?.validExpression === true && v?.validCondition === true,
      );

      setTodoValido(allValid);
      return newArray;
    });
  };

  //handler para pedir los datos
  const handleGenerarGrafico = async (tipo) => {
    const payload = {
      ajuste_canal_tiempo_tormenta: casosTormenta,
      ajuste_canal_tiempo_bueno: casosBueno,
    };

    try {
      const res = await axios.post(API_PEDIR_DATOS_PRUEBA, {
        sensorId: 0,
        ajustes: payload,
        canal: tipo,
      });

      // suponiendo que devuelve una lista de pares [x, y]
      const data = res.data;

      if (tipo === "tormenta") setGraficoTormentaData(data);
      else setGraficoBuenoData(data);
    } catch (err) {
      alert("Error al generar gráfico: " + err.message);
    }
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
                onClick={() =>
                  handleAdd(
                    setCasosTormenta,
                    setValidacionesTormenta,
                    setTodoTormentaValido,
                  )
                }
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
                onRemove={(i) =>
                  handleRemove(setCasosTormenta, setValidacionesTormenta, i)
                }
                onValidateChange={(i, validData) =>
                  handleValidChange(
                    setValidacionesTormenta,
                    i,
                    validData,
                    setTodoTormentaValido,
                  )
                }
              />
            ))}
            <Button
              variant="contained"
              color="success"
              disabled={!todoTormentaValido}
              onClick={() => handleGenerarGrafico("tormenta")}
            >
              Generar gráfico tiempo tormenta
            </Button>
          </PaperBox>

          {/* GRAFICO TORMENTA */}
          {/* GRAFICO TORMENTA */}
          {graficoTormentaData && (
            <PaperBox sx={{ width: "100%", maxWidth: "80%", mx: "auto" }}>
              <GraficoAjustesMemo pares={graficoTormentaData} tipo="tormenta" />
            </PaperBox>
          )}
          {/* <Box sx={{ mt: 2 }}>
            <Typography variant="h6">Casos Tormenta actuales:</Typography>
            <pre>{JSON.stringify(casosTormenta, null, 2)}</pre>
            <pre>{JSON.stringify(validacionesTormenta, null, 2)}</pre>
          </Box> */}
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
                onClick={() =>
                  handleAdd(
                    setCasosBueno,
                    setValidacionesBueno,
                    setTodoBuenoValido,
                  )
                }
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
                onRemove={(i) =>
                  handleRemove(setCasosBueno, setValidacionesBueno, i)
                }
                onValidateChange={(i, validData) =>
                  handleValidChange(
                    setValidacionesBueno,
                    i,
                    validData,
                    setTodoBuenoValido,
                  )
                }
              />
            ))}

            <Button
              variant="contained"
              color="primary"
              disabled={!todoBuenoValido}
              onClick={() => handleGenerarGrafico("bueno")}
            >
              Generar gráfico tiempo bueno
            </Button>
          </PaperBox>

          {/* GRAFICO BUENO */}
          {graficoBuenoData && (
            <PaperBox sx={{ width: "100%", maxWidth: "80%", mx: "auto" }}>
              <GraficoAjustesMemo pares={graficoBuenoData} tipo="bueno" />
            </PaperBox>
          )}
          {/* <Box sx={{ mt: 2 }}>
            <Typography variant="h6">Casos Bueno actuales:</Typography>
            <pre>{JSON.stringify(casosBueno, null, 2)}</pre>
            <pre>{JSON.stringify(validacionesBueno, null, 2)}</pre>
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
              disabled={!todoBuenoValido || !todoTormentaValido}
            >
              Subir ajustes
            </Button>

            <AjustesDialog
              open={dialogOpen}
              onClose={handleCerrarDialog}
              jsonData={{
                ajuste_canal_tiempo_tormenta: casosTormenta,
                ajuste_canal_tiempo_bueno: casosBueno,
              }}
              todoFullValido={todoBuenoValido && todoTormentaValido}
            />
          </Box>
          {graficoTormentaData && (
            <PaperBox sx={{ width: "100%", maxWidth: "80%", mx: "auto" }}>
              <GraficoAjustesMemo pares={graficoTormentaData} tipo="tormenta" />
            </PaperBox>
          )}
          {graficoBuenoData && (
            <PaperBox sx={{ width: "100%", maxWidth: "80%", mx: "auto" }}>
              <GraficoAjustesMemo pares={graficoBuenoData} tipo="bueno" />
            </PaperBox>
          )}
        </CustomTabPanel>
      </Box>
    </SuperCaja>
  );
};

export default AjustesView;
