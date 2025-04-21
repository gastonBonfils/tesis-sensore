// import React from "react";
import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import { Box } from "@mui/material";
import axios from "axios";
import { useState, useEffect } from "react";
import { API_ENDPOINT_HOURS, API_ENDPOINT_DESDE } from "../../utils/ApiTypes";

/**
 * La verdad que este archivo quedó medio un quilombo pero se puede entender
 * si leido secuencialmente
 * En que consiste este archivo? Acá se arma la componente del gráfico básico
 * que muestra datos en tiempo real
 * Las cosas que se hacen en este archivo (en orden de que se ven) son:
 *  - fetch de datos iniciales
 *  - fetch de datos nuevos
 *  - opciones del grafico
 *  - componente del grafico
 * Si esto lo ve alguien en el futuro y pensas "que bosta de codigo por dios"
 * y sabes que lo podes mejorar, entonces mejoralo porque yo medio que estoy
 * aprendiendo sobre la marcha
 */

function procesarDatos(fechasArrayProcesadas, datosArray) {
  /**
   * Convierte los datos en forma
   * [tormenta1, tormenta2, ...]
   * a
   * [[fecha1, tormenta1], [fecha2, tormenta2]]
   *
   *
   */
  const datosSeries = fechasArrayProcesadas.map((fecha, i) => [
    fecha,
    datosArray[i],
  ]);

  return datosSeries;
}

const NewChart = ({ sensorId }) => {
  // declaración de endpoitns
  const API_SENSOR_HOURS = `${API_ENDPOINT_HOURS}/${sensorId}`;
  const API_SENSOR_DESDE = `${API_ENDPOINT_DESDE}/${sensorId}`;

  // Maxima horas de datos
  const MAX_ALLOWED_HOURS = 12;
  // cambiar esto te cambia las horas iniciales

  // declaracion de estados
  // estos bichitos son los que se le pasan a los graficos
  const [fechas, setFechas] = useState([]);
  const [tormenta, setTormenta] = useState([]);
  const [bueno, setBueno] = useState([]);
  const [descargas, setDescargas] = useState([]);

  const [ultimaFecha, setUltimaFecha] = useState(0);

  const [maxAbsBueno, setMaxAbsBueno] = useState(1000);

  /*Los datos son de la forma
  fechas = [fecha1, fecha2, ....]
  tormenta = [[fecha1, tormenta1], [fecha2, tormenta2], ...]
  bueno idem

  Esto es porque a esta libreria le gusta los datos asi

  En un principio trataba las fechas como categorias, pero ahora se tratan como fechas
  (ver fechasProcesadas en el useEffect)

  Si esto funciona bien, no deberia haber problema con datos viejos
  */

  // flags por las dudis
  const [isLoading, setIsLoading] = useState(true);
  const [errorRequest, setErrorRequest] = useState(false);

  // --- DECLARACION DE useEffects ---
  // useEffect que hace la request inicial (depende de sensorId)
  useEffect(() => {
    const fetchInitialData = async (hours) => {
      // función que hace la request de las últimas hours hs

      // declaro que se esta cargandando
      setIsLoading(true);
      setFechas([]);

      try {
        // hago la request
        console.log("Haciendo request inicial de ", sensorId);
        const response = await axios.get(API_SENSOR_HOURS, {
          params: {
            last_hours: hours,
          },
        });

        // seteo acá la data inicial
        const initialData = response.data;
        console.log("Cant de datos: ", initialData.length);
        if (!initialData || initialData.length === 0) {
          setIsLoading(false);
          setErrorRequest(true);
          console.warn("Initial data is empty or undefined.");
          return;
        }

        // Procesar los datos para extraer fechas y valores
        const fechasArray = [];
        const tormentaArray = [];
        const buenoArray = [];
        const descargasArray = [];

        initialData.forEach((item) => {
          fechasArray.push(item.fecha_medida); // Guardar fecha
          tormentaArray.push(item.tiempo_tormenta_ajustado); // Guardar valor de tormenta
          buenoArray.push(item.tiempo_bueno_ajustado); // Guardar valor de "bueno"
          descargasArray.push(item.canal_descarga);
        });

        const maxAbsBuenoValue = Math.max(...buenoArray.map(Math.abs));
        const roundedMaxAbsBuenoValue =
          Math.round(maxAbsBuenoValue / 100) * 100;
        console.log("Maximo absoluto bueno: ", roundedMaxAbsBuenoValue);
        setMaxAbsBueno(roundedMaxAbsBuenoValue + 100);

        //las pasamos a formato fecha
        const fechasProcesadas = fechasArray.map((f) => new Date(f).getTime());
        // procesamos los datos al formato que le gusta al grafico
        const tormentaSeries = procesarDatos(fechasProcesadas, tormentaArray);
        const buenoSeries = procesarDatos(fechasProcesadas, buenoArray);
        const descargasSeries = procesarDatos(fechasProcesadas, descargasArray);

        // Actualizar los estados
        setFechas(fechasProcesadas);
        setTormenta(tormentaSeries);
        setBueno(buenoSeries);
        setDescargas(descargasSeries);

        setUltimaFecha(fechasProcesadas[fechasProcesadas.length - 1]);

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

  // useEffect del polling

  // // LOS DATOS VIENEN ORDENADOS JIJIJIJIJIIJI
  useEffect(() => {
    // isFetching sirve para controlar que no se hagan requests mientras se
    // esta eseperando otra
    let isFetching = false;
    const interval = setInterval(async () => {
      if (isFetching) return; // retorno si se esta haciendo uan request
      if (fechas.length === 0) return; // retorno por las udas

      //sacar en el futuro pero es de debu
      console.log("Largo de fechas: ", fechas.length); //sacar

      const nuevaFecha = ultimaFecha + 1000; //un sec para evitar datos repetidos
      // console.log("Última fecha registrada: ", nuevaFecha);

      isFetching = true;

      //capaz deberia envolver todo en un try
      const response = await axios.get(API_SENSOR_DESDE, {
        params: {
          // Usar el último timestamp para obtener solo datos nuevos
          // lo corregimos a nuestra zona horaria (-3UTC)
          // muy trucho lo se pero es lo que hay
          hora_inicio: nuevaFecha - 3 * 60 * 60 * 1000,
        },
      });

      //en datosNueovs guardamos los datos nuevos, da!!!
      const datosNuevos = response.data;
      console.log("Nuevos datos: ", datosNuevos);

      //CASO QUE LOS DATOS SEAN VACIAOS
      if (datosNuevos.length === 0) {
        console.log("No hay datos nuevos");
        return;
      }

      // CASO QUE HAYA DATOS NUEVOS
      // pasamos los datos nuevos a formato [[fecha, tormetnta]]
      const fechasNuevas = [];
      const tormentasNuevas = [];
      const buenosNuevos = [];
      const descargasNuevas = [];

      datosNuevos.forEach((item) => {
        fechasNuevas.push(item.fecha_medida); // Guardar fecha
        tormentasNuevas.push(item.tiempo_tormenta_ajustado); // Guardar valor de tormenta
        buenosNuevos.push(item.tiempo_bueno_ajustado); // Guardar valor de "bueno"
        descargasNuevas.push(item.canal_descarga);
      });

      const fechasProcesadas = fechasNuevas.map((f) => new Date(f).getTime());
      // const fechasProcesadas = fechasNuevas;

      //ACTUALIZAMOS LA ULTIMA FECHA
      // este oneliner horrible me lo tiró copilot, capaz cambiarlo
      setUltimaFecha(
        fechasProcesadas[fechasProcesadas.length - 1]
          ? fechasProcesadas[fechasProcesadas.length - 1]
          : fechas[fechas.length - 1]
      );
      // hacemos la "tupla" de los datos
      const tormentaSeriesNuevas = procesarDatos(
        fechasProcesadas,
        tormentasNuevas
      );
      const buenoSeriesNuevas = procesarDatos(fechasProcesadas, buenosNuevos);
      const descargasSeriesNuevas = procesarDatos(
        fechasProcesadas,
        descargasNuevas
      );

      const maxAbsBuenoValue = Math.max(...buenosNuevos.map(Math.abs));
      const roundedMaxAbsBuenoValue = Math.round(maxAbsBuenoValue / 100) * 100;
      console.log("Maximo bueno absoluto:", roundedMaxAbsBuenoValue);

      setMaxAbsBueno(
        Math.max(roundedMaxAbsBuenoValue + 100, roundedMaxAbsBuenoValue + 100)
      );

      const fechasViejas = fechas;
      const tormentasViejas = tormenta;
      const buenosViejos = bueno;
      const descargasViejas = descargas;

      // ELIMINAR LOS DATOS MAS VIEJOS QUE LA HORA MAXIMA PERMITIDA
      // con el estimado que tenemos 2 datos cada 3 secs (0.6666 datos/s)
      // tenemos un "maximo teorico" de HORAS*60*60*0.666
      // por ejemplo para 12 hs tenemos 28800 datos
      // por ahora en vez de renegar borrando datos, directamente pongo un cap
      // con un slice
      const MAX_DATA = MAX_ALLOWED_HOURS * 60 * 40;

      // Actualizar los estados
      setFechas([...fechasViejas, ...fechasProcesadas].slice(-MAX_DATA));
      setTormenta(
        [...tormentasViejas, ...tormentaSeriesNuevas].slice(-MAX_DATA)
      );
      setBueno([...buenosViejos, ...buenoSeriesNuevas].slice(-MAX_DATA));
      setDescargas(
        [...descargasViejas, ...descargasSeriesNuevas].slice(-MAX_DATA)
      );

      //al formatter le gusta dejar el codigo de la manera mas fea posible que brocna

      isFetching = false;
    }, 5000); // 5 segundos

    return () => clearInterval(interval);
    // agregar isLoading hace que este efecto entre en juego cuando cambia
    // el isLoading. esto capaz deberia ser mas cuidadoso
    // fechas para que este bichito se actualize cuando hay cambio de datos
  }, [isLoading, fechas]);

  /****COMIENZO DE BLOQUE DE CONFIGURACIÓN DE GRÁFICO*****/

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

    chart: {
      type: "line", //Tipo de grafico
      alignTicks: false,
      // zoomType: "x", //en que ejes queremos zoom (mouse sombrando)

      // dejar esto asi hace que ande el zoom con ruedita
      // zooming: {
      //   //
      // },
      // },
      zoomType: "xy",
      events: {
        selection: function (event) {
          // const y1 = event.yAxis?.find(
          //   (axis) => axis.axis?.options.index === 0
          // );
          // const y2 = event.yAxis?.find(
          //   (axis) => axis.axis?.options.index === 1
          // );

          // console.log("prueba de zoom", y1, y2);

          // if (y1) {
          //   this.yAxis[0].setExtremes(y1.min, y1.max, true, false);
          // }

          // if (y2) {
          //   this.yAxis[1].setExtremes(y2.min, y2.max, true, false);
          // }
          console.log(
            "max y min de eje 0",
            event.yAxis[0].min,
            event.yAxis[0].max
          );
          console.log(
            "max y min de eje 1",
            event.yAxis[1].min,
            event.yAxis[1].max
          );

          console.log("diff en eje x", event.xAxis[0].max - event.xAxis[0].min);

          return false; // evita el zoom global
        },
      },

      animation: false,

      // panning: {
      //   enabled: true,
      //   type: "x",
      // },

      // margin: [20, 20, 20, 20],
      // marginTop: 20,
      // marginRight: 40,
      // spacingTop: -20,
    },
    title: {
      text: `Sensor ${sensorId} - Tiempo por estado`,
    },
    rangeSelector: {
      //botones para selección de rango
      // son los que se encuentra arriba a la izq del gráfico
      enabled: true,
      allButtonsEnabled: true,
      // preserveDataGrouping: true,
      buttons: [
        {
          type: "all",
          // count: 12,
          text: "12hs",
          title: "Ver 12 horas",
          events: {
            click: function () {
              console.log("Click en 12h");
              // handleTimeRangeChange(1);
            },
          },

          // preserveDataGrouping: true,
        },
        {
          type: "hour",
          count: 6,
          text: "6h",
          title: "Ver 6 horas",
          events: {
            click: function () {
              console.log("Click en 6h");
              // handleTimeRangeChange(1);
            },
          },
          // preserveDataGrouping: true,
        },
        {
          type: "hour",
          count: 3,
          text: "3h",
          title: "Ver 3 horas",
          events: {
            click: function () {
              console.log("Click en 3h");
              // handleTimeRangeChange(1);
            },
          },
          // preserveDataGrouping: true,
        },
        {
          type: "hour",
          count: 1,
          text: "1h",
          title: "Ver una hora",
          events: {
            click: function () {
              console.log("Click en 1h");
              // handleTimeRangeChange(1);
            },
          },
          // preserveDataGrouping: true,
        },
        {
          type: "minute",
          count: 10,
          text: "10m",
          title: "Ver 10 minutos",
          events: {
            click: function () {
              console.log("Click en 10mins");
              // handleTimeRangeChange(1);
            },
          },
          // preserveDataGrouping: true,
        },
      ],
      selected: 3, //boton de 1hs por default
      inputEnabled: false,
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
       */

      height: 0,
    },
    navigator: {
      enabled: true,

      // la altura y el color es para sacar la linea porque no tiene sentido
      // dejar la linea de tiempo bueno sola
      // probé agregar la de tiempo tormenta y se bugeaba abuso
      height: 20,
      series: {
        color: "#00000000",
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
        maxPadding: 0.5,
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
            color: "#f44336",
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
        // tickAmout: 5,
        // alignTicks: false,
        // endOnTick: false,
      },
      {
        // Eje der
        id: 1,
        labels: {
          format: "{value}",
          style: {
            color: "#1111ff",
          },
        },

        title: {
          text: "Tiempo bueno [V/m]",
        },
        min: -maxAbsBueno,
        max: maxAbsBueno,
        opposite: true, // Eje derecho
        tickInterval: 1000,
        endOnTick: false,
        startOnTick: false,
        // tickAmout: 5,
        // alignTicks: false,
        // endOnTick: false,
        // gridLineWidth: 0,
        // showLastLabel: true,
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
        data: tormenta,
        color: "#F44336",
        yAxis: 0,
      },
      {
        name: "Tiempo bueno",
        data: bueno,
        color: "#1111FF",
        yAxis: 1,
      },
      {
        name: "Descargas",
        data: descargas,
        color: "#11FF11",
        yAxis: 2,
      },
    ],
  };

  if (isLoading || fechas.length === 0) {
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
      />
    </Box>
  );
};

export default NewChart;
