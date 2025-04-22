// import React from "react";
import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import { Box } from "@mui/material";
import axios from "axios";
import { useState, useEffect } from "react";
import {
  API_ENDPOINT_HOURS,
  API_ENDPOINT_DESDE,
  API_ENDPOINT_FORMATTED_DESDE,
  API_ENDPOINT_FORMATTED_HOURS,
} from "../../utils/ApiTypes";

/**
 * La verdad que este archivo quedó medio un quilombo pero se puede entender
 *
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

const OtroRefactor = ({ sensorId }) => {
  // declaración de endpoints
  // const API_SENSOR_HOURS = `${API_ENDPOINT_HOURS}/${sensorId}`;
  // const API_SENSOR_DESDE = `${API_ENDPOINT_DESDE}/${sensorId}`;

  const API_SENSOR_FORMATTED_HOURS = `${API_ENDPOINT_FORMATTED_HOURS}/${sensorId}`;
  const API_SENSOR_FORMATTED_DESDE = `${API_ENDPOINT_FORMATTED_DESDE}/${sensorId}`;

  // Maxima horas de datos
  const MAX_ALLOWED_HOURS = 12;
  // cambiar esto te cambia las horas iniciales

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

  // declaracion de estados
  // estos son los que van a tener TODOS los datos (del maximo rango permitido)
  // en formato [[fecha1, tormenta1], [fecha2, tormenta2], ...]
  const [fullFechas, setFullFechas] = useState([]);
  const [fullTormenta, setFullTormenta] = useState([]);
  const [fullBueno, setFullBueno] = useState([]);
  const [fullDescargas, setFullDescargas] = useState([]);

  // mientras que estos bichitos son los que se le pasan a los graficos
  // los cuales van a ser slices de los anteriores (mismo formato)
  const [fechas, setFechas] = useState([]);
  const [tormenta, setTormenta] = useState([]);
  const [bueno, setBueno] = useState([]);
  const [descargas, setDescargas] = useState([]);

  const [ultimaFecha, setUltimaFecha] = useState(0);
  const [maxAbsBueno, setMaxAbsBueno] = useState(1000);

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
        // no debería suceder que la data sea vacía pero si que los datos internos lo sean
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

        // console.log("Largos de cada array");
        // console.log("Fechas: ", fechasArray.length);
        // console.log("Tormenta: ", tormentaArray.length);
        // console.log("Bueno: ", buenoArray.length);
        // console.log("Descargas: ", descargasArray.length);

        // Verificamos que los arrays tengan la misma longitud
        if (
          !fechasArray ||
          !tormentaArray ||
          !buenoArray ||
          !descargasArray ||
          fechasArray.length !== tormentaArray.length ||
          fechasArray.length !== buenoArray.length ||
          fechasArray.length !== descargasArray.length
        ) {
          setIsLoading(false);
          setErrorRequest(true);
          console.warn("Data arrays have different lengths.");
          return;
        } // nunca debería saltar ese error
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

  // if (isLoading || fechas.length === 0) {
  return <div>Loading...</div>;
  // }
  // return (
  //   // acá simplemente devolvemos el bicho
  //   /**
  //    * COMENTARIO IMPORTANTE
  //    * La libreria Highcharts tiene varios tipos de gráficos ya preparados
  //    * Para esto los que nos pueden servir principalmente son el normal y
  //    * el stockChart.
  //    * Mucho de probar se basaba en probar comentando o cambiando la linea
  //    * constructorType={"stockChart"}
  //    * Con esta linea presente, el grafico toma funcionalidad de stockChart
  //    * y algunos de sus elementos que trae por defaul andan 1000 veces mejor
  //    * por ejemplo el navigator empieza a tener la funcionalidad de actualizarse
  //    * si esta pegado a la derecha del todo.
  //    * A fecha de hoy (21/04) decido dejarlo en modo stockChart y trabajar sobre eso
  //    *
  //    *      */
  //   <Box>
  //     <HighchartsReact
  //       highcharts={Highcharts}
  //       constructorType={"stockChart"}
  //       options={options}
  //     />
  //   </Box>
  // );
};

export default OtroRefactor;
