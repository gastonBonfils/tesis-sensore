import SuperCaja from "../components/StyleComponentes/SuperCaja";
import PaperBox from "../components/StyleComponentes/PaperBox";
import { useState, useEffect } from "react";
import { Box, TextField, Typography, Button, Tabs, Tab } from "@mui/material";
import PropTypes from "prop-types";
import axios from "axios";

import GraficoCampoCalibracion from "../components/CalibracionComponents/GraficoCampoCalibracion";
import { API_PEDIR_AJUSTES, API_SUBIR_AJUSTES } from "../utils/ApiTypes";

import { jsonAStringPolinomios } from "../funciones_calibracion/FuncionesCalibracion";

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

// Un polinomio representado como objeto plano
// const polinomio = {
//   tipo: "CANAL TIEMPO BUENO",
//   rango: { desde: -2088.24, hasta: 0 },
//   coeficientes: [1.133, 132.438],
//   expresion: "Y=A*X + B",
// };

// function parseFloatConComa(input) {
//   /**
//    * Parsea los floats reemplazando las , por .
//    */
//   return parseFloat(input.replace(",", "."));
// }

function parsearTextoAPolinomios(textoPegado) {
  const lineas = textoPegado.trim().split("\n");
  const polinomios = [];

  for (const linea of lineas) {
    const columnas = linea.split("\t");

    // if (columnas.length < 2) continue; // salteamos líneas vacías o con pocos datos

    const tipo = columnas[0]?.trim(); // Ej: "CANAL TIEMPO BUENO"
    const expresion = columnas[2]?.trim(); // Ej: "Y=A*X + B" //esto es ignorable

    // Formato: [a;b]
    const regexAB = /\[([-\d.]+);([-\d.]+)\]/;

    // Formato: [a] - [b]
    const regexSeparado = /\[([-\d.]+)\]\s*-\s*\[([-\d.]+)\]/;

    // Extraer rango, si no lo encuentra pasa a la siguiente columna
    const rangoStr = columnas[1]?.trim();

    let desde = null;
    let hasta = null;

    // Probar primer formato: [a;b]
    let match = rangoStr?.match(regexAB);
    if (match) {
      desde = parseFloat(match[1]);
      hasta = parseFloat(match[2]);
    } else {
      // Probar segundo formato: [a] - [b]
      match = rangoStr?.match(regexSeparado);
      if (match) {
        desde = parseFloat(match[1]);
        hasta = parseFloat(match[2]);
      }
    }

    if (!match) {
      continue;
    }

    // Extraer coeficientes. Los busca a partir de la columna 3
    const coeficientes = [];
    for (let i = 3; i < columnas.length; i++) {
      const valor = parseFloat(columnas[i]);
      if (!isNaN(valor)) coeficientes.push(valor);
    }

    polinomios.push({
      tipo,
      expresion,
      rango: { desde, hasta },
      coeficientes,
    });
  }

  return polinomios;
}

// Un polinomio representado como objeto plano
// const polinomio = {
//   tipo: "CANAL TIEMPO BUENO",
//   rango: { desde: -2088.24, hasta: 0 },
//   coeficientes: [1.133, 132.438],
//   expresion: "Y=A*X + B",
// };

function polinomiosCampoAJSON(polinomios, tipo) {
  const jsonSalida = polinomios
    .filter((p) => Array.isArray(p.coeficientes) && p.coeficientes.length > 0)
    .map((p) => ({
      rango: [p.rango.desde, p.rango.hasta],
      parametros: p.coeficientes,
    }));

  let resultado = null;
  if (tipo === "campoTormenta") {
    resultado = {
      ajuste_canal_tormenta: jsonSalida,
    };
  } else {
    resultado = {
      ajuste_canal_tiempo_bueno: jsonSalida,
    };
  }
  // console.log(resultado);

  return resultado;
}

const AjustesNuevosView = () => {
  //Cosas de las tabs
  const [selectedTab, setSelectedTab] = useState(0);

  const handleCambioTab = (event, newValue) => {
    setSelectedTab(newValue);
  };
  //fin de cosas de las tabs

  // const [textoPegado, setTextoPegado] = useState("");

  // const handleChangeTextoPegado = (event) => {
  //   const nuevoTexto = event.target.value;
  //   setTextoPegado(nuevoTexto);
  // };

  const [textosPegados, setTextosPegados] = useState({
    canalTormenta: "",
    canalBueno: "",
    tempTormenta: "",
    tempBueno: "",
  });

  const handleChangeTexto = (event, nombreCampo) => {
    setTextosPegados((prev) => ({
      ...prev,
      [nombreCampo]: event.target.value,
    }));
  };

  const procesadoTormenta = parsearTextoAPolinomios(
    textosPegados.canalTormenta
  );

  const procesadoBueno = parsearTextoAPolinomios(textosPegados.canalBueno);

  console.log("Procesado tormenta: ", procesadoTormenta);
  console.log("Procesado bueno: ", procesadoBueno);

  //polinomios de campo
  // const [polinomiosTormenta, setPolinomiosTormenta] = useState([]);
  const [jsonTormenta, setJsonTormenta] = useState("");
  const [jsonBueno, setJsonBueno] = useState("");

  // temperatura
  const [valorBaseTempTormenta, setValorBaseTempTormenta] = useState(0);
  const [polinomiosTempTormenta, setPolinomiosTempTormenta] = useState([]);

  const [valorBaseTempBueno, setValorBaseTempBueno] = useState(0);
  const [polinomiosTempBueno, setPolinomiosTempBueno] = useState([]);

  // pedir datos del ajuste anterior
  const [ajusteViejoJson, setAjusteViejoJson] = useState({});
  useEffect(() => {
    const fetchDatos = async () => {
      try {
        console.log(`Calibracion> Request de calibracion...`);
        const response = await axios.get(API_PEDIR_AJUSTES, {
          params: {
            molino_id: 1,
          },
        });

        const nuevosDatos = response.data;

        console.log("Dashboard> Datos de dashboards recibidos:", nuevosDatos);

        // Actualizamos el estado con los nuevos datos
        setAjusteViejoJson(nuevosDatos);
      } catch (error) {
        console.error("Calibracion> Error al pedir:", error);
        // setErrorRequest(true);
      }
      // setIsLoading(false);
    };

    // Llamamos a la función inmediatamente al montar
    fetchDatos();
  }, []);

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
            <Tab label="Ajuste actual" {...a11yProps(5)} />
          </Tabs>
        </PaperBox>
        <CustomTabPanel value={selectedTab} index={0}>
          <PaperBox>
            {/* tiempo tormenta */}
            <TextField
              label="Campo Tormenta"
              multiline
              rows={6}
              fullWidth
              variant="outlined"
              value={textosPegados.canalTormenta}
              onChange={(e) => handleChangeTexto(e, "canalTormenta")}
            />
          </PaperBox>
          {/* Mostrar los datos procesados */}
          <Typography variant="h6" sx={{ mt: 2 }}>
            Datos procesados Tormenta:
          </Typography>

          {procesadoTormenta.map((polinomio, index) => (
            <div key={index}>
              <Typography variant="subtitle1">
                <strong>{polinomio.tipo}</strong>
              </Typography>
              <Typography variant="body2">
                Rango: {polinomio.rango.desde} a {polinomio.rango.hasta}
              </Typography>
              <Typography variant="body2">
                Expresión: {polinomio.expresion}
              </Typography>
              <Typography variant="body2">
                Coeficientes: {polinomio.coeficientes.join(", ")}
              </Typography>
              <hr />
            </div>
          ))}

          <Button
            variant="contained"
            onClick={() => {
              const resultado = polinomiosCampoAJSON(
                procesadoTormenta,
                "campoTormenta"
              );
              setJsonTormenta(resultado);
            }}
          >
            Generar Grafico tormenta
          </Button>

          {jsonTormenta && (
            <PaperBox>
              <GraficoCampoCalibracion
                jsonCampo={jsonTormenta}
                tipo={"campoTormenta"}
              />
            </PaperBox>
          )}
        </CustomTabPanel>
        <CustomTabPanel value={selectedTab} index={1}>
          {/* ------------- tiempo BUENO ----------------- */}
          <PaperBox>
            <TextField
              label="Campo Bueno"
              multiline
              rows={6}
              fullWidth
              variant="outlined"
              value={textosPegados.canalBueno}
              onChange={(e) => handleChangeTexto(e, "canalBueno")}
            />
          </PaperBox>
          {/* Mostrar los datos procesados */}
          <Typography variant="h6" sx={{ mt: 2 }}>
            Datos procesados Bueno:
          </Typography>

          {procesadoBueno.map((polinomio, index) => (
            <div key={index}>
              <Typography variant="subtitle1">
                <strong>{polinomio.tipo}</strong>
              </Typography>
              <Typography variant="body2">
                Rango: {polinomio.rango.desde} a {polinomio.rango.hasta}
              </Typography>
              <Typography variant="body2">
                Expresión: {polinomio.expresion}
              </Typography>
              <Typography variant="body2">
                Coeficientes: {polinomio.coeficientes.join(", ")}
              </Typography>
              <hr />
            </div>
          ))}

          <Button
            variant="contained"
            onClick={() => {
              const resultado = polinomiosCampoAJSON(
                procesadoBueno,
                "campoBueno"
              );
              setJsonBueno(resultado);
            }}
          >
            Generar Grafico Bueno
          </Button>

          {jsonBueno && (
            <PaperBox>
              <GraficoCampoCalibracion
                jsonCampo={jsonBueno}
                tipo={"campoBueno"}
              />
            </PaperBox>
          )}
        </CustomTabPanel>
        <CustomTabPanel value={selectedTab} index={2}>
          {/* offset temperatura tormenta */}
        </CustomTabPanel>
        <CustomTabPanel value={selectedTab} index={3}>
          {/* offset temperatura bueno */}
        </CustomTabPanel>
        <CustomTabPanel value={selectedTab} index={4}>
          {/* pag chequeo */}
          <Box
            sx={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
            }}
          ></Box>
        </CustomTabPanel>
        <CustomTabPanel value={selectedTab} index={5}>
          {/* pag ajustes actuales */}
          <Box
            sx={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
            }}
          >
            <Typography variant="h6" gutterBottom>
              Resultado formateado:
            </Typography>
            <pre>{JSON.stringify(ajusteViejoJson, null, 2)}</pre>
          </Box>
        </CustomTabPanel>
      </Box>
    </SuperCaja>
  );
};

export default AjustesNuevosView;
