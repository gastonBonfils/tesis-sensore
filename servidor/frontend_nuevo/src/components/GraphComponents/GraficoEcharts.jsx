import ReactEcharts from "echarts-for-react";
import { Box, CircularProgress, Typography } from "@mui/material";
import axios from "axios";
import { useState, useEffect, useRef } from "react";
import {
  API_ENDPOINT_FORMATTED_DESDE,
  API_ENDPOINT_FORMATTED_HOURS,
} from "../../utils/ApiTypes";

import {
  COLOR_BUENO,
  COLOR_DESCARGAS,
  COLOR_TORMENTA,
} from "../../utils/Colores";

import PaperBox from "../StyleComponentes/PaperBox";
import { data } from "react-router-dom";

/** EXPLICACION FULL
 * En este archivo se maneja el componente de gráfico a tiempo real
 * Esto incluye
 *  Request de datos iniciales
 *  Polling de datos nuevos
 *  Cualquier juguetito que le agregue al grafico
 *
 * Primero que todo, este grafico es llamado desde RealTime (que seria la vista
 *  de todo lo relacionado al monitoreo de a tiempo real)
 * Cuando es llamado se le pasan los props
 *  sensorId: id del bicho a monitorear
 *  max_hours: cantidad de horas maximas, se pasa a traves de los botones
 *    en BotonesHoras.jsx
 *  onReady: funcion? para manejar los botones habilitados. Se llama en el
 *    request inicial nomas
 *
 *
 * El camino de los datos es
 *  Declaro los arreglos fullDATA
 *  Hago la request inicial, los escribo
 *  En cada polling, le agrego los datos nuevos
 *
 * Si tocamos un boton de los de hora, el grafico se vuelve a dibujar
 *  por lo que vuelve a pedir toda la data de nuevo
 * No es demasiado eficiente pero es a solucion mas sencilla
 *
 */

const LoadingComponent = () => {
  return (
    <Box
      sx={{
        display: "flex",
        alignContent: "center",
        justifyContent: "center",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* <PaperBox> */}
      <Typography variant="h5">Obteniendo datos...</Typography>
      <CircularProgress />
      {/* </PaperBox> */}
    </Box>
  );
};

const ErrorComponent = ({ message }) => {
  return (
    <Box
      sx={{
        display: "flex",
        alignContent: "center",
        justifyContent: "center",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* <PaperBox> */}
      <Typography variant="h5"> {message} </Typography>
      {/* <CircularProgress /> */}
      {/* </PaperBox> */}
    </Box>
  );
};
const GraficoTiempoReal = ({
  dataGrafico,
  isLoading,
  sensorId,
  max_hours,
  onReady,
  minTT,
  maxTT,
  minTB,
  maxTB,
}) => {
  // declaración de endpoints
  const API_SENSOR_FORMATTED_HOURS = `${API_ENDPOINT_FORMATTED_HOURS}/${sensorId}`;
  const API_SENSOR_FORMATTED_DESDE = `${API_ENDPOINT_FORMATTED_DESDE}/${sensorId}`;

  /* Maxima horas de datos
   * El valor se le pasa por prop, a traves de los botones en BotonesHoras.jsx
   * Cuando se cambia max_hours, se hace de vuelta el grafico (ver dependecias)
   * Con este dato definimos el maximo tamano del slice
   * Esto lo obtenemos del estimado que me llegan 40 datos por minuto
   */

  const MAX_ALLOWED_HOURS = max_hours;
  const EST_POR_MINUTO = 40;
  const MAX_SLICE = MAX_ALLOWED_HOURS * 60 * EST_POR_MINUTO;

  //COLOREEEEEEEEEEEES

  // const chartRef = useRef(null);

  const [ultimaFecha, setUltimaFecha] = useState(0);

  // const [fullFechas, setFullFechas] = useState([]);
  // const [fullTormenta, setFullTormenta] = useState([]);
  // const [fullBueno, setFullBueno] = useState([]);
  // const [fullDescargas, setFullDescargas] = useState([]);

  const fullFechas = dataGrafico.listaFechas;
  const fullTormenta = dataGrafico.listaTiempoTormenta;
  const fullBueno = dataGrafico.listaTiempoBueno;
  const fullDescargas = dataGrafico.listaDescargas;
  // const

  // const [isLoading, setIsLoading] = useState(true);
  const [errorRequest, setErrorRequest] = useState(false);

  // const [maxAbsBueno, setMaxAbsBueno] = useState(3500);

  /** --------- useEffect para pedir los datos iniciales ---------
   * Este use effect hace la request de los datos iniciales
   * El endpoint te devuelve todos los datos de las ultimas N horas
   * Este useEffect se llama cuando: se cambia el id o se cambian las horas
   */
  // useEffect(() => {
  //   const fetchInitialData = async (hours) => {
  //     // función que hace la request de las últimas hours hs

  //     // declaro que se esta cargandando
  //     setIsLoading(true);
  //     setFullFechas([]);

  //     try {
  //       // hago la request
  //       console.log(
  //         `Haciendo request inicial de molino ${sensorId} de ${hours} horas`
  //       );
  //       const response = await axios.get(API_SENSOR_FORMATTED_HOURS, {
  //         params: {
  //           last_hours: hours,
  //         },
  //       });

  //       // seteo acá la data inicial
  //       const initialData = response.data;
  //       console.log("Data recibida ", initialData);
  //       // no debería suceder que la data sea vacía pero si
  //       // podría ser que los datos internos lo sean
  //       if (!initialData || initialData.length === 0) {
  //         setIsLoading(false);
  //         setErrorRequest(true);
  //         console.warn("Initial data is empty or undefined.");
  //         return;
  //       }

  //       // Procesar los datos para extraer fechas y valores
  //       const fechasArray = initialData.fecha_medida;
  //       const tormentaArray = initialData.tiempo_tormenta_ajustado;
  //       const buenoArray = initialData.tiempo_bueno_ajustado;
  //       const descargasArray = initialData.canal_descargas;

  //       console.log("Largo de Fechas: ", fechasArray.length);

  //       if (fechasArray.length === 0) {
  //         console.warn("Data inicial vacia.");
  //         setIsLoading(false);
  //         const fecha_actual = new Date();
  //         console.warn(`Defaulteando la fecha a `, fecha_actual.toISOString());
  //         setUltimaFecha(fecha_actual.toISOString());
  //       } else {
  //         // este else capaz que se peude revertir

  //         // Ahora tengo la data inicial, hay pasarlas al formato [[]]
  //         // y ademas hacer el slice para los que se muestran en el gráfico

  //         // fechas se mantiene igual
  //         const tormentaArrayProcesadas = fechasArray.map((fecha, i) => [
  //           fecha,
  //           tormentaArray[i],
  //         ]);
  //         const buenoArrayProcesadas = fechasArray.map((fecha, i) => [
  //           fecha,
  //           buenoArray[i],
  //         ]);
  //         const descargasArrayProcesadas = fechasArray.map((fecha, i) => [
  //           fecha,
  //           descargasArray[i],
  //         ]);

  //         setUltimaFecha(fechasArray[fechasArray.length - 1]);

  //         //y actualizo los bichitos iniciales
  //         setFullFechas(fechasArray.slice(-MAX_SLICE));
  //         setFullTormenta(tormentaArrayProcesadas.slice(-MAX_SLICE));
  //         setFullBueno(buenoArrayProcesadas.slice(-MAX_SLICE));
  //         setFullDescargas(descargasArrayProcesadas.slice(-MAX_SLICE));
  //       }

  //       setIsLoading(false);

  //       // llamo el onReady para volver a habilitar los botones
  //       onReady?.();
  //     } catch (error) {
  //       // bloque de error por las dudas
  //       setErrorRequest(true);
  //       setIsLoading(true);
  //       onReady?.();
  //       console.error("Error fetching initial data:", error);
  //     }
  //   };

  //   // Llamamos a lo de arriba
  //   fetchInitialData(MAX_ALLOWED_HOURS);

  //   // su depdencia en sensorId para que se haga en los cambios de pag
  // }, [sensorId, max_hours]);

  // /** --------------- useEffect del polling  -------------------
  //  * Las dependencias no se si tan bien pero
  //  * Este useEffect tiene la función de polling que se pide cada 5 secs
  //  *  (podria ver de ajustar el tiempo segun la hora maxima que se esta viendo)
  //  * El endpoint se que se usa te devuelve los datos desde una cierta hora,
  //  * entonces si el ultimo dato qeu tenes es una medicion de las 12:30:00 entonces
  //  * pide los datos desde las 12:30:01 y los concatena a los datos que tenemos
  //  * Estos datos estan limitados al MAX_SLICE que es el maximo permitido
  //  * asumiendo que nos llegan 40~ datos por minuto.
  //  *
  //  */
  // useEffect(() => {
  //   // Arrancamos el polling
  //   const interval = setInterval(async () => {
  //     // console.log("ULTIMA FECHA EN EL POLLING ", ultimaFecha);

  //     const fechaOriginal = new Date(ultimaFecha);
  //     // Agregamos 1 segundo a la última fecha
  //     const fechaAPedir = new Date(fechaOriginal.getTime() + 1000);

  //     try {
  //       console.log(
  //         `Polling de molino ${sensorId} desde ${fechaAPedir.toISOString()} RESTAR 3 HORAS`
  //       );
  //       const response = await axios.get(API_SENSOR_FORMATTED_DESDE, {
  //         params: {
  //           // Usar el último timestamp para obtener solo datos nuevos
  //           // lo corregimos a nuestra zona horaria (-3UTC)
  //           // muy trucho lo se pero es lo que hay
  //           hora_inicio: fechaAPedir - 3 * 60 * 60 * 1000,
  //         },
  //       });

  //       const nuevosDatos = response.data;
  //       console.log("Nuevos datos recibidos", nuevosDatos);

  //       const nuevasFechas = nuevosDatos.fecha_medida;
  //       // verificamos que no sean vaci
  //       if (!nuevasFechas || nuevasFechas.length === 0) {
  //         console.warn("No hay nuevos datos");
  //         return;
  //       }

  //       const nuevasTormenta = nuevosDatos.tiempo_tormenta_ajustado;
  //       const nuevasBueno = nuevosDatos.tiempo_bueno_ajustado;
  //       const nuevasDescargas = nuevosDatos.canal_descargas;

  //       const tormentaArrayProcesadas = nuevasFechas.map((fecha, i) => [
  //         fecha,
  //         nuevasTormenta[i],
  //       ]);
  //       const buenoArrayProcesadas = nuevasFechas.map((fecha, i) => [
  //         fecha,
  //         nuevasBueno[i],
  //       ]);
  //       const descargasArrayProcesadas = nuevasFechas.map((fecha, i) => [
  //         fecha,
  //         nuevasDescargas[i],
  //       ]);

  //       setFullFechas((prevFechas) =>
  //         [...prevFechas, ...nuevasFechas].slice(-MAX_SLICE)
  //       );
  //       setFullTormenta((prevTormenta) =>
  //         [...prevTormenta, ...tormentaArrayProcesadas].slice(-MAX_SLICE)
  //       );
  //       setFullBueno((prevBueno) =>
  //         [...prevBueno, ...buenoArrayProcesadas].slice(-MAX_SLICE)
  //       );
  //       setFullDescargas((prevDescargas) =>
  //         [...prevDescargas, ...descargasArrayProcesadas].slice(-MAX_SLICE)
  //       );

  //       setUltimaFecha(nuevasFechas[nuevasFechas.length - 1]);
  //     } catch (error) {
  //       console.error("Error en el polling:", error);
  //       setErrorRequest(true);
  //     }
  //   }, 5000);

  //   return () => clearInterval(interval); // Limpiamos el intervalo al desmontar el componente
  // }, [fullFechas, ultimaFecha]);

  // ---------------------------------------------------------
  // ----------------- CONFIG DEL GRAFICO --------------------
  // ---------------------------------------------------------
  const options = {
    // el title capaz lo pasamos a la sidebar
    title: {
      text: `Sensor ${sensorId}`,
    },

    // toolbox son los botones de arriba a la derecha
    toolbox: {
      feature: {
        // dataZoom: {
        //   yAxisIndex: "none",
        // },
        restore: {
          title: "reset zoom",
        },
        saveAsImage: {},
      },
    },
    legend: {
      // enabled: true,
    },

    // barrita de zoom
    dataZoom: [
      {
        type: "slider",
        // start: 0,
        // end: 10,
      },
      {
        // start: 0,
        // end: 10,
      },
    ],
    // tooltip es lo que se muestra cuando pasas la manito
    tooltip: {
      trigger: "axis",
      // position: function (pt) {
      //   return [pt[0], "10%"];
      // },
      formatter: function (params) {
        let fecha = params[0].axisValueLabel;
        let texto = `${fecha}<br/>`;

        params.forEach((serie) => {
          const valor = Math.round(serie.data[1]); // redondea el segundo elemento del array [fecha, valor]
          texto += `${serie.marker} ${serie.seriesName}: ${valor} V/m <br/>`;
        });

        return texto;
      },
    },

    xAxis: [
      //eje del x de tiempo
      {
        type: "time",

        labels: {
          formatter: function () {
            const axis = this.axis;
            const range = axis.max - axis.min;

            // const FIVE_MINUTES = 5 * 60 * 1000; // en milisegundos

            if (range <= 8 * 60 * 1000) {
              return new Date(this.value).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false,
              });
            } else {
              return new Date(this.value).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              });
            }
          },
        },
      },
    ],
    /**
     * EJE Y Y EL DOBLE EJE
     * Para que hay un doble eje andando se declaran dos yAxis
     * Este primer yAxis es el del tiempo tormenta
     * Esto es la config del eje por lo que solo se configuran cosas como
     * labels
     * texto
     * min y max
     */
    yAxis: [
      {
        //eje 0
        //eje izq TIEMPO TORMENTA
        id: 0,
        name: "Tiempo tormenta [V/m]",
        nameTextStyle: {
          color: COLOR_TORMENTA,
        },
        axisLabel: {
          formatter: `{value}`,
          color: COLOR_TORMENTA,
        },
        // min: -30000,
        // max: 30000,
        min: minTT,
        max: maxTT,
        opposite: false, // Eje izquierdo
      },
      {
        // Eje der, tiempo bueno
        id: 1,
        name: "Tiempo bueno [V/m]",
        nameTextStyle: {
          color: COLOR_BUENO,
        },
        axisLabel: {
          formatter: `{value}`,
          color: COLOR_BUENO,
        },
        // min: Math.min(-maxAbsBueno, -200),
        // max: Math.max(maxAbsBueno, 200),
        min: minTB,
        max: maxTB,
        opposite: true, // Eje derecho
      },
      {
        //eje oculto descargas
        id: 2,
        show: false,

        title: {
          text: null,
        },
        startValue: 400, //esto no esta andando como esperado, ver bien dsp
      },
    ],

    series: [
      /**
       * Acá declaramos "las lineas"
       * La primera es el tiempo tormenta ajustado (SACAR EL AJUSTADO)
       * y le decimos que tome la data que declaramos arriba en los useEffect
       * Le pasamos nombre, data, colorcito y que eje usar
       */
      {
        name: "Tiempo tormenta",
        type: "line",
        symbol: "none",
        data: fullTormenta,

        color: COLOR_TORMENTA,
        yAxisIndex: 0,
      },
      {
        name: "Tiempo bueno",
        type: "line",
        symbol: "none",

        data: fullBueno,

        color: COLOR_BUENO,
        yAxisIndex: 1,
      },
      {
        name: "Descargas",
        type: "line",
        symbol: "none",

        data: fullDescargas,

        color: COLOR_DESCARGAS,
        yAxisIndex: 2,
      },
    ],
  };

  // TODO: estos dos return, hacelos mas lindos (una cajita algo)
  // (o un gif de loading algo algo algo)
  if (isLoading || !fullFechas) {
    // return <div>Loading...</div>;
    return <LoadingComponent />;
  }
  if (fullFechas && fullFechas.length === 0) {
    const msgVacio =
      max_hours === 1
        ? `No hay datos en la última hora`
        : `No hay datos en las últimas ${max_hours} horas`;
    return <ErrorComponent message={msgVacio} />;
  }
  return (
    // acá simplemente devolvemos el bicho
    /*Ocupa el 100% de su espacio disponible que este espacio
     * Se lo damos bien en RealTime.jsx*/

    <Box sx={{ width: "100%", height: "100%" }}>
      <ReactEcharts
        // ref={chartRef}
        option={options}
        className="react_for_echarts"
        style={{ width: "100%", height: "100%" }}
      />
    </Box>
  );
};

export default GraficoTiempoReal;
