import ReactEcharts from "echarts-for-react";
import { Box } from "@mui/material";
import axios from "axios";
import { useState, useEffect, useRef } from "react";
import {
  API_ENDPOINT_FORMATTED_DESDE,
  API_ENDPOINT_FORMATTED_HOURS,
} from "../../utils/ApiTypes";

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

const GraficoTiempoReal = ({ sensorId, max_hours, onReady }) => {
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
  const COLOR_TORMENTA = "#F44336";
  const COLOR_BUENO = "#1111FF";
  const COLOR_DESCARGAS = "#11FF11";

  // const chartRef = useRef(null);

  const [ultimaFecha, setUltimaFecha] = useState(0);

  const [fullFechas, setFullFechas] = useState([]);
  const [fullTormenta, setFullTormenta] = useState([]);
  const [fullBueno, setFullBueno] = useState([]);
  const [fullDescargas, setFullDescargas] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [errorRequest, setErrorRequest] = useState(false);

  const [maxAbsBueno, setMaxAbsBueno] = useState(3500);
  useEffect(() => {
    const fetchInitialData = async (hours) => {
      // función que hace la request de las últimas hours hs

      // declaro que se esta cargandando
      setIsLoading(true);
      setFullFechas([]);

      try {
        // hago la request
        console.log(
          `Haciendo request inicial de molino ${sensorId} de ${hours} horas`
        );
        const response = await axios.get(API_SENSOR_FORMATTED_HOURS, {
          params: {
            last_hours: hours,
          },
        });

        // seteo acá la data inicial
        const initialData = response.data;
        console.log("Data recibida ", initialData);
        // no debería suceder que la data sea vacía pero si
        // podría ser que los datos internos lo sean
        if (!initialData || initialData.length === 0) {
          setIsLoading(false);
          setErrorRequest(true);
          console.warn("Initial data is empty or undefined.");
          return;
        }

        // Procesar los datos para extraer fechas y valores
        const fechasArray = initialData.fecha_medida;
        const tormentaArray = initialData.tiempo_tormenta_ajustado;
        const buenoArray = initialData.tiempo_bueno_ajustado;
        const descargasArray = initialData.canal_descargas;

        console.log("Largo de Fechas: ", fechasArray.length);

        // Ahora tengo la data inicial, hay pasarlas al formato [[]]
        // y ademas hacer el slice para los que se muestran en el gráfico

        // fechas se mantiene igual
        const tormentaArrayProcesadas = fechasArray.map((fecha, i) => [
          fecha,
          tormentaArray[i],
        ]);
        const buenoArrayProcesadas = fechasArray.map((fecha, i) => [
          fecha,
          buenoArray[i],
        ]);
        const descargasArrayProcesadas = fechasArray.map((fecha, i) => [
          fecha,
          descargasArray[i],
        ]);

        setUltimaFecha(fechasArray[fechasArray.length - 1]);

        //y actualizo los bichitos iniciales
        setFullFechas(fechasArray.slice(-MAX_SLICE));
        setFullTormenta(tormentaArrayProcesadas.slice(-MAX_SLICE));
        setFullBueno(buenoArrayProcesadas.slice(-MAX_SLICE));
        setFullDescargas(descargasArrayProcesadas.slice(-MAX_SLICE));
        // esta deberia ser la unica y ultima vez que actualizamos las cosas
        // por set. Deberia renombrarlos a "data inicial"

        setMaxAbsBueno(3000);

        setIsLoading(false);
        onReady?.();
      } catch (error) {
        // bloque de error por las dudas
        setErrorRequest(true);
        setIsLoading(true);
        onReady?.();
        console.error("Error fetching initial data:", error);
      }
    };

    // Llamamos a lo de arriba
    fetchInitialData(MAX_ALLOWED_HOURS);

    // su depdencia en sensorId para que se haga en los cambios de pag
  }, [sensorId, max_hours]);

  //
  useEffect(() => {
    // Arrancamos el polling
    const interval = setInterval(async () => {
      console.log("por hacer polling");
      const fechaOriginal = new Date(ultimaFecha);
      // Agregamos 1 segundo a la última fecha
      const fechaAPedir = new Date(fechaOriginal.getTime() + 1000);

      try {
        console.log(
          `Polling de molino ${sensorId} desde ${fechaAPedir.toISOString()} RESTAR 3 HORAS`
        );
        const response = await axios.get(API_SENSOR_FORMATTED_DESDE, {
          params: {
            // Usar el último timestamp para obtener solo datos nuevos
            // lo corregimos a nuestra zona horaria (-3UTC)
            // muy trucho lo se pero es lo que hay
            hora_inicio: fechaAPedir - 3 * 60 * 60 * 1000,
          },
        });

        const nuevosDatos = response.data;
        console.log("Nuevos datos recibidos", nuevosDatos);

        const nuevasFechas = nuevosDatos.fecha_medida;
        // verificamos que no sean vaci
        if (!nuevasFechas || nuevasFechas.length === 0) {
          console.warn("No hay nuevos datos");
          return;
        }

        const nuevasTormenta = nuevosDatos.tiempo_tormenta_ajustado;
        const nuevasBueno = nuevosDatos.tiempo_bueno_ajustado;
        const nuevasDescargas = nuevosDatos.canal_descargas;

        const tormentaArrayProcesadas = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevasTormenta[i],
        ]);
        const buenoArrayProcesadas = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevasBueno[i],
        ]);
        const descargasArrayProcesadas = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevasDescargas[i],
        ]);

        setFullFechas((prevFechas) =>
          [...prevFechas, ...nuevasFechas].slice(-MAX_SLICE)
        );
        setFullTormenta((prevTormenta) =>
          [...prevTormenta, ...tormentaArrayProcesadas].slice(-MAX_SLICE)
        );
        setFullBueno((prevBueno) =>
          [...prevBueno, ...buenoArrayProcesadas].slice(-MAX_SLICE)
        );
        setFullDescargas((prevDescargas) =>
          [...prevDescargas, ...descargasArrayProcesadas].slice(-MAX_SLICE)
        );

        setUltimaFecha(nuevasFechas[nuevasFechas.length - 1]);
      } catch (error) {
        console.error("Error en el polling:", error);
        setErrorRequest(true);
        setIsPolling(false);
      }
    }, 5000);

    return () => clearInterval(interval); // Limpiamos el intervalo al desmontar el componente
  }, [fullFechas]);

  // ---------------------------------------------------------
  // ----------------- CONFIG DEL GRAFICO --------------------
  // ---------------------------------------------------------
  const options = {
    // Usamos hora local

    // el title capaz lo pasamos a la sidebar
    title: {
      text: `Sensor ${sensorId} - Tiempo bueno y tormenta`,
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
    yAxis: [
      /**
       * EJE Y Y EL DOBLE EJE
       * Para que hay un doble eje andando se declaran dos yAxis
       * Este primer yAxis es el del tiempo tormenta
       * Esto es la config del eje por lo que solo se configuran cosas como
       * labels
       * texto
       * min y max
       */
      {
        //eje 0
        //eje izq TIEMPO TORMENTA
        id: 0,
        name: "Tiempo tormenta [V/m]",
        nameTextStyle: {
          color: COLOR_TORMENTA,
        },
        axisLabel: {
          formatter: `{value} V/m`,
          color: COLOR_TORMENTA,
        },
        min: -30000,
        max: 30000,
        opposite: false, // Eje izquierdo
      },
      {
        // Eje der
        id: 1,
        name: "Tiempo bueno [V/m]",
        nameTextStyle: {
          color: COLOR_BUENO,
        },
        axisLabel: {
          formatter: `{value} V/m`,
          color: COLOR_BUENO,
        },
        min: Math.min(-maxAbsBueno, -200),
        max: Math.max(maxAbsBueno, 200),
        opposite: true, // Eje derecho
      },
      {
        //eje oculto descargas
        id: 2,
        labels: {
          enabled: false,
          // format: "",
        },
        title: {
          text: null,
        },
        min: 400,
      },
    ],
    // tooltip es lo que se muestra cuando pasas la manito
    tooltip: {
      trigger: "axis",
      // position: function (pt) {
      //   return [pt[0], "10%"];
      // },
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
      enabled: true,
    },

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
        dataGrouping: {
          enabled: false,
        },
        color: COLOR_TORMENTA,
        yAxis: 0,
      },
      {
        name: "Tiempo bueno",
        type: "line",
        symbol: "none",

        data: fullBueno,
        dataGrouping: {
          enabled: false,
        },
        color: COLOR_BUENO,
        yAxis: 1,
      },
      {
        name: "Descargas",
        type: "line",
        symbol: "none",

        data: fullDescargas,
        dataGrouping: {
          enabled: false,
        },
        color: COLOR_DESCARGAS,
        yAxis: 2,
      },
    ],
  };

  if (isLoading || fullFechas.length === 0) {
    return <div>Loading...</div>;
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
