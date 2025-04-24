// import React from "react";
import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import { Box } from "@mui/material";
import axios from "axios";
import { useState, useEffect, useRef } from "react";
import {
  API_ENDPOINT_FORMATTED_DESDE,
  API_ENDPOINT_FORMATTED_HOURS,
} from "../../utils/ApiTypes";

/**
 * La verdad que este archivo quedó medio un quilombo pero se puede entender
 * si leido secuencialmente
 * En que consiste este archivo? Acá se arma la componente del gráfico básico
 * que muestra datos en tiempo real
 
 * Si esto lo ve alguien en el futuro y pensas "que bosta de codigo por dios"
 * y sabes que lo podes mejorar, entonces mejoralo porque yo medio que estoy
 * aprendiendo sobre la marcha
 * NUEVO FLUJO
 * Ahora tenemos
 * - datos iniciales
 * - datos full
 * - datos en la serie
 * Los datos full son un useState que se fetchea al inicio y se actualiza
 * cada vez que hay un polling
 * Los datos iniciales tambien son un useState pero estos solo se setean al
 * inicio 
 * Luego para actualizar los datos, usamos addPoint y setData (funciones de la
 * libreria de highcharts) que estan optimizadas para esto
 * Las funciones de cambio de rango setean la data haciendo un slice 
 * de full data
 * Mientras que el polling añade datos punto por punto y shifteando 
 * es decir, si agrego 5, se van 5
 * 
 * Ventajas? mas rapido (creo), el navigator anda bien
 *
 * ERRORES CONOCIDOS
 * - El cambio de rango llama a un redraw pero el polling tambien por lo que
 *   a veces cuando tocas los botones, no hacen nada
 *   Por ahora (24/04) si tocas el boton de rango y justo hay un polling 
 *   entonces el boton no hace nada, solo hay tocarlo en el momento correcto
 * - Queda pendiente setear de manera correcta los maximos y minimos de tb
 * 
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

  /**
   * A los gráficos le gustan los datos en formato
   * [[fecha1, tormenta1], [fecha2, tormenta2], ...] (similar para bueno y descargas)
   * El endpoint devuelve los datos en formato
   * {
        "fecha_medida": [fecha1, fecha2, ...],
        "tiempo_bueno_ajustado": [tb1, tb2, ...],
        "tiempo_tormenta_ajustado": [tt1, tt2, ...],
        "canal_descargas": [cd1, cd2, ...]
     }
   * Por lo que es necesario procesar los datos para que sean compatibles
   * con la librería de gráficos
   * Por otro lado, los botones van a ser modificados para que si toco 10 mins
   * entonces los datos que tiene el gráfico son los de los últimos 10 mins
   * asi el navigator queda mas cómodo de usar
   */

  // ---------- declaracion de estados de full data -------------------------
  // estos son los que van a tener TODOS los datos (del maximo rango permitido)
  // en formato [[fecha1, tormenta1], [fecha2, tormenta2], ...]
  const [fullFechas, setFullFechas] = useState([]);
  const [fullTormenta, setFullTormenta] = useState([]);
  const [fullBueno, setFullBueno] = useState([]);
  const [fullDescargas, setFullDescargas] = useState([]);

  // ultima fecha_medida
  const [ultimaFecha, setUltimaFecha] = useState(0);

  // --- declaracion de los datos iniciales ---
  const [fechasIniciales, setFechasIniciales] = useState([]);
  const [tormentaIniciales, setTormentaIniciales] = useState([]);
  const [buenoIniciales, setBuenoIniciales] = useState([]);
  const [descargasIniciales, setDescargasIniciales] = useState([]);

  // este bool lo queria usar para mostrar que se esta actualizando el rango
  // pero queda medio feo asi que lo dejo sueltito por ahora
  const [isUpdatingRange, setIsUpdatingRange] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [pendingRangeChange, setPendingRangeChange] = useState(null);

  // maximo absoluto de tiempo bueno (de los que estamos mostrando)
  const [maxAbsBueno, setMaxAbsBueno] = useState(3500);

  const chartRef = useRef(null);

  // ---------------------------------------------------------
  // ----------FUNCION DE ESPERAR POLLING --------------------
  // ---------------------------------------------------------
  const waitForPollingToFinish = () => {
    return new Promise((resolve) => {
      const check = () => {
        if (!isPolling) {
          resolve();
        } else {
          setTimeout(check, 50); // chequea cada 50ms
        }
      };
      check();
    });
  };

  // ---------------------------------------------------------
  // -------------- FUNCION CAMBIO DE RANGO ------------------
  // ---------------------------------------------------------
  // funcion encargada de modificar los datos que se muestran en el gráfico
  // dependiendo de la cantidad de horas que se le pase

  const changeTimeRange = async (hours) => {
    // el total de datos permitidos es un estimado dado a que recibimos
    // mas o menos 0.666 datos por segundo (40 datos en un minuto)
    // (1 datos cada 1.5 secs)
    // si en el futuro los sensores se ponen mas chetos, hay que cambiar el est

    // await waitForPollingToFinish();

    if (isPolling) {
      console.log(`Polling en curso, dejamos ${hours} hs pendientes`);
      setPendingRangeChange(hours);
      console.log("ESTO NO HACE NADA, CAMBIAR AAA");
      return;
    }
    //sino cambiamos directo
    console.log(`Cambiando rango a ${hours} hs`);

    const maxAllowedSlice = hours * 60 * EST_POR_MINUTO;

    const chart = chartRef.current?.chart;
    if (chart) {
      chart.series[0].setData(fullTormenta.slice(-maxAllowedSlice), false);
      chart.series[1].setData(fullBueno.slice(-maxAllowedSlice), false);
      chart.series[2].setData(fullDescargas.slice(-maxAllowedSlice), false);

      // tambien deberia actualizar el maximo absoluto
      // const maxAbsBueno = getMaxAbsBueno(fullBueno.slice(-maxAllowedSlice));
      // chart.yAxis[1].setExtremes(
      //
      //
      //   false
      // );

      chart.redraw();
    }
  };

  // funcion encarga de obtener el maximo absoluto de bueno
  const getMaxAbsBueno = (buenoArray) => {
    // Buscamos el valor máximo absoluto en el array de bueno
    let maxAbs = 0;
    for (let i = 0; i < buenoArray.length; i++) {
      const value = Math.abs(buenoArray[i][1]);
      if (value > maxAbs) {
        maxAbs = value;
      }
    }
    // Redondeamos al 100 más cercano
    console.log("Maximo absoluto de bueno antes de redondeo: ", maxAbs);
    maxAbs = Math.ceil(maxAbs / 100) * 100;

    return maxAbs;
  };

  // flags por las dudis
  const [isLoading, setIsLoading] = useState(true);
  const [errorRequest, setErrorRequest] = useState(false);

  // ---------------------------------------------------------
  // ------------- useEffect de request inciial --------------
  // ---------------------------------------------------------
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
        setFullFechas(fechasArray);
        setFullTormenta(tormentaArrayProcesadas);
        setFullBueno(buenoArrayProcesadas);
        setFullDescargas(descargasArrayProcesadas);

        setUltimaFecha(fechasArray[fechasArray.length - 1]);

        //y actualizo los bichitos iniciales
        setFechasIniciales(fechasArray.slice(-MAX_SLICE));
        setTormentaIniciales(tormentaArrayProcesadas.slice(-MAX_SLICE));
        setBuenoIniciales(buenoArrayProcesadas.slice(-MAX_SLICE));
        setDescargasIniciales(descargasArrayProcesadas.slice(-MAX_SLICE));
        // esta deberia ser la unica y ultima vez que actualizamos las cosas
        // por set. Deberia renombrarlos a "data inicial"

        // seteo el maximo absoluto de bueno inicial
        setMaxAbsBueno(getMaxAbsBueno(buenoArrayProcesadas.slice(-MAX_SLICE)));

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

  // --------------------------------------------
  // --------  useEffect del polling ------------
  // --------------------------------------------
  useEffect(() => {
    // flag para que no se hagan request cuando ya tamos esperando otra
    // let isFetching = false;
    const interval = setInterval(async () => {
      if (isPolling) {
        console.log("Se apuró el polling, cortando...");
        return; // Si ya estamos esperando una respuesta, no hacemos otra request
      }
      if (isLoading) {
        return; // Si todavía esta cargando (no hay daatos), no hacemos nada
      }

      // console.log para debugear que hay nuevos datos
      console.log("Cantidad de datos", fullFechas.length);

      const fechaOriginal = new Date(ultimaFecha);
      const fechaAPedir = new Date(fechaOriginal.getTime() + 1000); // Agregamos 1 segundo a la última fecha
      // console.log("Ultima fecha a pedir", fechaAPedir);

      setIsPolling(true); // Marcamos que estamos esperando una respuesta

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

        // procesamos los nuevos datos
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

        // seteo los estados de los arrays completos y siempre limitandolos
        // al MAX_SLICE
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

        const chart = chartRef.current?.chart;

        if (chart) {
          /** ESto agrega los nuevos puntos al grafico de una manera "imperativa"
           * i.e. es una manera mas optimizada y eficiente de agregar puntos que
           * andar renegando con un useState
           *
           */

          for (let i = 0; i < tormentaArrayProcesadas.length; i++) {
            chart.series[0].addPoint(tormentaArrayProcesadas[i], false, true);
            chart.series[1].addPoint(buenoArrayProcesadas[i], false, true);
            chart.series[2].addPoint(descargasArrayProcesadas[i], false, true);
          }

          // Redibuja el gráfico para mostrar los nuevos datos
          chart.redraw();
          // console.log("Redibujo de polling")
        }

        setIsPolling(false);

        /**
         * Por como esta hecho el codigo, las lineas anteriores
         * setean un cambio sobre fullFechas lo cual es una dependencia
         * del useEffect del cambio de rango por lo que (si yo entiendob bien)
         * Polling -> cambio en fechas -> cambio en rango ->
         * -> cambio en los arreglos a mostrar -> actualizacion en el grafico
         */
      } catch (error) {
        console.error("Error en el polling:", error);
        setErrorRequest(true);
        setIsPolling(false);
      }
    }, 5000);

    return () => clearInterval(interval); // Limpiamos el intervalo al desmontar el componente
  }, [isLoading, fullFechas]);

  useEffect(() => {
    console.log("Polling", isPolling);
  }, [isPolling]);
  // ---------------------------------------------------------
  // ----------------- CONFIG DEL GRAFICO --------------------
  // ---------------------------------------------------------
  const options = {
    /**
     * Para la config del grafico se pasa todo por options
     * es bastante mas ordenado que la otra libreria
     *
     */
    // Con esto sacamos el charts.com horrible
    credits: {
      enabled: false,
    },
    // Usamos hora local
    time: {
      useUTC: false,
      timezone: "America/Argentina/Buenos_Aires", // Usar nombre oficial IANA
    },
    exporting: {
      enabled: true, //  la opción de exportar
    },

    chart: {
      type: "line", //Tipo de grafico
      alignTicks: false,
      zoomType: "x", //en que ejes queremos zoom (mouse sombrando)

      // dejar esto asi hace que ande el zoom con ruedita
      // zooming: {
      //   //
      // },
      // },
      // zoomType: "xy",
      // esto queda comentado porque me interesa capaz trabarjlo en el futuro
      // events: {
      //   selection: function (event) {
      //     // const y1 = event.yAxis?.find(
      //     //   (axis) => axis.axis?.options.index === 0
      //     // );
      //     // const y2 = event.yAxis?.find(
      //     //   (axis) => axis.axis?.options.index === 1
      //     // );

      //     // console.log("prueba de zoom", y1, y2);

      //     // if (y1) {
      //     //   this.yAxis[0].setExtremes(y1.min, y1.max, true, false);
      //     // }

      //     // if (y2) {
      //     //   this.yAxis[1].setExtremes(y2.min, y2.max, true, false);
      //     // }
      //     console.log(
      //       "max y min de eje 0",
      //       event.yAxis[0].min,
      //       event.yAxis[0].max
      //     );
      //     console.log(
      //       "max y min de eje 1",
      //       event.yAxis[1].min,
      //       event.yAxis[1].max
      //     );

      //     console.log("diff en eje x", event.xAxis[0].max - event.xAxis[0].min);

      //     // this.yAxis[0].setExtremes(-30000, 30000, true, false);

      //     return false; // evita el zoom global
      //   },
      // },

      animation: false,
    },
    title: {
      text: `Sensor ${sensorId} - Tiempo bueno y tormenta`,
    },
    rangeSelector: {
      //botones para selección de rango
      // son los que se encuentra arriba a la izq del gráfico
      // estos botones normalmente son para hacer zoom pero en este caso
      // los cambiamos para seleccionar el rango de tiempo visible, por lo que
      // en vez de "hacer zoom en la barra", hacer que la barra "ocupe el maximo rango"
      // de esta manera el navigator se vuelve mas usable
      enabled: true,
      allButtonsEnabled: true,

      buttons: [
        {
          text: "12hs",
          title: "Ver 12 horas",
          events: {
            click: function () {
              console.log("Click en 12h");
              changeTimeRange(12);
            },
          },
        },
        {
          text: "6h",
          title: "Ver 6 horas",
          events: {
            click: function () {
              console.log("Click en 6h");
              changeTimeRange(6);
            },
          },
        },
        {
          type: "hour",
          count: 3,
          text: "3h",
          title: "Ver 3 horas",
          events: {
            click: function () {
              console.log("Click en 3h");
              changeTimeRange(3);
            },
          },
        },
        {
          text: "1h",
          title: "Ver una hora",
          events: {
            click: function () {
              console.log("Click en 1h");
              changeTimeRange(1);
            },
          },
        },
        {
          text: "10m",
          title: "Ver 10 minutos",
          events: {
            click: function () {
              console.log("Click en 10mins");
              changeTimeRange(10 / 60);
            },
          },
        },
      ],
      selected: 3, //boton de 1hs por default
      inputEnabled: false, //con esto te muestra fechas
    },
    /*
    Por alguna razon suceden estas cosas
    - Los botones de selección de rango andan solo si le agregas un evento que no hace nada
    - El polling y el movimiento del grafico anda solo con el navigator
      - si pones solo la scrollbar, no solo que no anda sino que la scrollbar tiende a suicidadarse
    */
    scrollbar: {
      /**
       * Okay, desactivar la scrollbar hace que el navigator no se actualice
       * cuando lo moves. Pero la scrollbar es al pedo si ya esta el navigator
       * por lo que decidi hacerla de altura 0 para que nadie la use y para
       * que ande el live update.
       * Son esas cosas de la vida que uno no puede entender
       * El drama de hacerla altura 0 es la consola escupe un error molesto
       * aaaaaaAaaaaaaaaaaaaaarg
       * NO SE COMO ESE ERROR MALIGNO DESAPARECIÓ AAAAAAAAAAAAAAAAA
       * Ahora que lo veo bien, la scrollbar hacia que el navigator
       * actualice el grafico mientras lo movias. Pero tenelos asi aumenta
       * bastante la performance
       * AHORA DE VUELTA NO ANDA AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
       */
      enabled: false,
      height: 0,
    },
    navigator: {
      enabled: true,
      // stickToMax: true,
      // adaptToUpdatedData: false,

      // la altura y el color es para sacar la linea porque no tiene sentido
      // dejar la linea de tiempo bueno sola
      // probé agregar la de tiempo tormenta y se bugeaba abuso
      height: 20,
      series: {
        dataGrouping: {
          enabled: false,
        },
        color: "#00000000",
        // data: descargas,
      },
    },

    xAxis: [
      //eje del x de tiempo
      {
        type: "datetime",
        // categories: fechas, //queda comentado
        title: {
          text: "[hh:mm]",
        },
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
        // este combo de lineas hace que el grafico (a veces) deje un espacio
        // en blanco
        // el "a veces" es por el polling medio que lo marea
        // endOnTick: true,
        // maxPadding: 0.5,
        // max: Date.now(),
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
      //tooltip creo que es cuando le pasas la manito por encima
      // que sea shared creo que hace que siga las dos lineas
      shared: true,
      split: false, //  split:false pone el tooltip en una misma cajita
    },
    legend: {
      enabled: true,
    },

    series: [
      /**
       * Acá declaramos "las lineas"
       * La primera es el tiempo tormenta ajustado (SACAR EL AJUSTADO)
       * y le decimos que tome la data que declaramos arriba en los useEffect
       * Le pasamos nombre, data, colorcito y que eje usar
       */
      {
        name: "Tiempo tormenta",
        data: tormentaIniciales,
        dataGrouping: {
          enabled: false,
        },
        color: COLOR_TORMENTA,
        yAxis: 0,
      },
      {
        name: "Tiempo bueno",
        data: buenoIniciales,
        dataGrouping: {
          enabled: false,
        },
        color: COLOR_BUENO,
        yAxis: 1,
      },
      {
        name: "Descargas",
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
      <HighchartsReact
        highcharts={Highcharts}
        constructorType={"stockChart"}
        options={options}
        ref={chartRef}
      />
    </Box>
  );
};

export default GraficoTiempoReal;
