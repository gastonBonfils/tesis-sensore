import ReactEcharts from "echarts-for-react";
import { Box } from "@mui/material";
import axios from "axios";
import { useState, useEffect, useRef } from "react";
import {
  API_ENDPOINT_FORMATTED_DESDE,
  API_ENDPOINT_FORMATTED_HOURS,
} from "../../utils/ApiTypes";

/**

 */

const GraficoTiempoReal = ({ sensorId }) => {
  // declaración de endpoints
  const API_SENSOR_FORMATTED_HOURS = `${API_ENDPOINT_FORMATTED_HOURS}/${sensorId}`;
  const API_SENSOR_FORMATTED_DESDE = `${API_ENDPOINT_FORMATTED_DESDE}/${sensorId}`;

  // Maxima horas de datos  // cambiar esto te cambia las horas iniciales
  const MAX_ALLOWED_HOURS = 12;
  const EST_POR_MINUTO = 40;
  const MAX_SLICE = MAX_ALLOWED_HOURS * 60 * EST_POR_MINUTO;

  //COLOREEEEEEEEEEEES
  const COLOR_TORMENTA = "#F44336";
  const COLOR_BUENO = "#1111FF";
  const COLOR_DESCARGAS = "#11FF11";

  const chartRef = useRef(null);

  const [ultimaFecha, setUltimaFecha] = useState(0);

  const [fechasIniciales, setFechasIniciales] = useState([]);
  const [tormentaIniciales, setTormentaIniciales] = useState([]);
  const [buenoIniciales, setBuenoIniciales] = useState([]);
  const [descargasIniciales, setDescargasIniciales] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [errorRequest, setErrorRequest] = useState(false);

  const [maxAbsBueno, setMaxAbsBueno] = useState(3500);
  useEffect(() => {
    const fetchInitialData = async (hours) => {
      // función que hace la request de las últimas hours hs

      // declaro que se esta cargandando
      setIsLoading(true);
      setFechasIniciales([]);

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

        // seteo los estados de los arrays completos
        // setFullFechas(fechasArray);
        // setFullTormenta(tormentaArrayProcesadas);
        // setFullBueno(buenoArrayProcesadas);
        // setFullDescargas(descargasArrayProcesadas);

        setUltimaFecha(fechasArray[fechasArray.length - 1]);

        //y actualizo los bichitos iniciales
        setFechasIniciales(fechasArray.slice(-MAX_SLICE));
        setTormentaIniciales(tormentaArrayProcesadas.slice(-MAX_SLICE));
        setBuenoIniciales(buenoArrayProcesadas.slice(-MAX_SLICE));
        setDescargasIniciales(descargasArrayProcesadas.slice(-MAX_SLICE));
        // esta deberia ser la unica y ultima vez que actualizamos las cosas
        // por set. Deberia renombrarlos a "data inicial"

        setMaxAbsBueno(3000);

        setIsLoading(false);
      } catch (error) {
        // bloque de error por las dudas
        setErrorRequest(true);
        setIsLoading(true);
        console.error("Error fetching initial data:", error);
      }
    };

    fetchInitialData(MAX_ALLOWED_HOURS);
    // su depdencia en sensorId para que se haga en los cambios de pag
  }, [sensorId]);

  // ---------- declaracion de estados de full data -------------------------
  // estos son los que van a tener TODOS los datos (del maximo rango permitido)
  // en formato [[fecha1, tormenta1], [fecha2, tormenta2], ...]

  // ---------------------------------------------------------
  // ----------------- CONFIG DEL GRAFICO --------------------
  // ---------------------------------------------------------
  const options = {
    // Usamos hora local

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
        //eje 1
        //eje izq TIEMPO TORMENTA
        id: 0,
        labels: {
          format: "{value}",
          style: {
            color: COLOR_TORMENTA,
          },
        },
        title: {
          text: "Tiempo tormenta [V/m]",
        },
        min: -30000,
        max: 30000,
        opposite: false, // Eje izquierdo
        tickInterval: 7500,
        endOnTick: false,
        startOnTick: false,
        gridLineWidth: 0,
        showLastLabel: true,
      },
      {
        // Eje der
        id: 1,
        labels: {
          format: "{value}",
          style: {
            color: COLOR_BUENO,
          },
        },

        title: {
          text: "Tiempo bueno [V/m]",
        },
        min: Math.min(-maxAbsBueno, -200),
        max: Math.max(maxAbsBueno, 200),
        opposite: true, // Eje derecho
        tickInterval: Math.round((maxAbsBueno * 2) / 7 / 100) * 100,
        endOnTick: false,
        startOnTick: false,
        gridLineWidth: 0,
        showLastLabel: true,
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
    tooltip: {
      trigger: "axis",
      // position: function (pt) {
      //   return [pt[0], "10%"];
      // },
    },
    toolbox: {
      feature: {
        dataZoom: {
          yAxisIndex: "none",
        },
        restore: {},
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
        data: tormentaIniciales,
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

        data: buenoIniciales,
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

        data: descargasIniciales,
        dataGrouping: {
          enabled: false,
        },
        color: COLOR_DESCARGAS,
        yAxis: 2,
      },
    ],
  };

  if (isLoading || fechasIniciales.length === 0) {
    return <div>Loading...</div>;
  }
  return (
    // acá simplemente devolvemos el bicho
    /**
     * COMENTARIO IMPORTANTE
     * La libreria Highcharts tiene varios tipos de gráficos ya preparados
     * Para esto los que nos pueden servir principalmente son el normal y
     * el stockChart.
     * Mucho de probar se basaba en probar comentando o cambiando la linea
     * constructorType={"stockChart"}
     * Con esta linea presente, el grafico toma funcionalidad de stockChart
     * y algunos de sus elementos que trae por defaul andan 1000 veces mejor
     * por ejemplo el navigator empieza a tener la funcionalidad de actualizarse
     * si esta pegado a la derecha del todo.
     * A fecha de hoy (21/04) decido dejarlo en modo stockChart y trabajar sobre eso
     *
     *      */
    <Box>
      <ReactEcharts
        ref={chartRef}
        option={options}
        // style={{ height: "100%", width: "100%" }}
        className="react_for_echarts"
      />
    </Box>
  );
};

export default GraficoTiempoReal;
