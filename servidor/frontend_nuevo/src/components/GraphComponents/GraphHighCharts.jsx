// import React from "react";
import Highcharts, { dateTimeFormat, format } from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import { Box, Button } from "@mui/material";
import axios from "axios";
import {
  useRef,
  useState,
  useEffect,
  memo,
  useImperativeHandle,
  use,
} from "react";
import { API_ENDPOINT_HOURS, API_ENDPOINT_DESDE } from "../../utils/ApiTypes";
import { data } from "react-router-dom";

const NewChart = ({ sensorId }) => {
  // declaración de endpoitns
  const API_SENSOR_HOURS = `${API_ENDPOINT_HOURS}/${sensorId}`;
  const API_SENSOR_DESDE = `${API_ENDPOINT_DESDE}/${sensorId}`;

  // declaracion de estados
  // estos bichitos son los que se le pasan a los graficos
  const [fechas, setFechas] = useState([]);
  const [tormenta, setTormenta] = useState([]);
  const [bueno, setBueno] = useState([]);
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

        initialData.forEach((item) => {
          fechasArray.push(item.fecha_medida); // Guardar fecha
          tormentaArray.push(item.tiempo_tormenta_ajustado); // Guardar valor de tormenta
          buenoArray.push(item.tiempo_bueno_ajustado); // Guardar valor de "bueno"
        });

        //las pasamos a formato fecha
        const fechasProcesadas = fechasArray.map((f) => new Date(f).getTime());
        // hacemos la "tupla" de los datos
        const tormentaSeries = fechasProcesadas.map((fecha, i) => [
          fecha,
          tormentaArray[i],
        ]);
        const buenoSeries = fechasProcesadas.map((fecha, i) => [
          fecha,
          buenoArray[i],
        ]);

        // Actualizar los estados
        setFechas(fechasProcesadas);
        setTormenta(tormentaSeries);
        setBueno(buenoSeries);
        setIsLoading(false);
      } catch (error) {
        // bloque de error por las dudas
        setErrorRequest(true);
        setIsLoading(true);
        console.error("Error fetching initial data:", error);
      }
    };

    fetchInitialData(12);
    // su depdencia en sensorId para que se haga en los cambios de pag
  }, [sensorId]);

  // Calcular el valor absoluto máximo de "bueno"
  const maxAbsBueno = Math.max(
    ...bueno.map((value) => Math.abs(value[1] || 0))
  );

  const options = {
    /**
     * Para la config del grafico se pasa todo por options
     * es bastante mas ordenado que la otra libreria
     *
     */
    // Usamos hora local
    time: {
      useUTC: false,
    },

    chart: {
      type: "line", //Tipo de grafico
      zoomType: "xy", //en que ejes queremos zoom (mouse sombrando)
    },
    title: {
      text: `Sensor ${sensorId} - Tiempo por estado`,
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
          format: "{value:%H:%M}",
        },

        // tickInterval sabe que es tiempo por lo que si queremos ticks cada
        // 10 mins hacemos (10 mins * 60 secs * 1000 ms)
        // tickPixelInterval no se si funciona como me gustaria
        // pero quiero que como maximo haya 10 o 6 ticks en pantalla
        // tickInterval: fechas.length / 10,
        //queda comentando para que no pierda tiempo al pedo
        // aaaaaaaaaaaaaaa
        tickInterval: 10 * 60 * 1000,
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
        labels: {
          format: "{value} V/m",
        },
        title: {
          text: "Tiempo tormenta ajustado [V/m]",
        },
        min: -30000,
        max: 30000,
        opposite: false, // Eje izquierdo
      },
      {
        // Eje der
        labels: {
          format: "{value} V/m",
        },

        title: {
          text: "Tiempo bueno ajustadon",
        },
        min: -maxAbsBueno,
        max: maxAbsBueno,
        opposite: true, // Eje derecho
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
        name: "Tiempo tormenta ajustado",
        data: tormenta,
        color: "#F44336",
        yAxis: 0,
      },
      {
        name: "Tiempo bueno ajustado",
        data: bueno,
        color: "#1111FF",
        yAxis: 1,
      },
    ],
  };

  return (
    // acá simplemente devolvemos el bicho
    <Box>
      <HighchartsReact
        highcharts={Highcharts}
        // constructorType={"stockChart"}
        options={options}
      />
    </Box>
  );
};

export default NewChart;
