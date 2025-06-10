import { create } from "zustand";
import axios from "axios";

import {
  API_ENDPOINT_FORMATTED_DESDE,
  API_ENDPOINT_FORMATTED_HOURS,
} from "../utils/ApiTypes";

const EST_POR_MINUTO = 40;

const useSensorDatosStore = create((set, get) => ({
  // "configuracion del store"
  // Setear las horas cuando hay que "resetear" el store
  selectedHours: 12,
  MAX_SLICE: selectedHours * 60 * EST_POR_MINUTO,

  //
  selectedSensorId: null,

  // Datos
  rawData: null,

  // Datos que van al grafico
  dataGrafico: {
    listaFechas: [],
    listaTiempoBueno: [],
    listaTiempoTormenta: [],
    listaDescargas: [],
  },

  // Datos de temp/rpm
  dataTempRpm: {
    listaTemp: [],
    listaRpm: [],
  },

  // Ultima fecha para el polling
  ultimaFecha: null,
  // Flag de isLoading
  isLoading: false,
  errorRequest: false,

  fetchInitialData: async (sensorId, hours) => {
    const API_SENSOR_FORMATTED_HOURS = `${API_ENDPOINT_FORMATTED_HOURS}/${sensorId}`;

    // restemaos los datos y seteamos para el fetch
    set({
      isLoading: true,
      errorRequest: false,
      rawData: [],
      dataGrafico: [],
      dataTempRpm: [],
    });
    // console.log("data pedida?");

    try {
      // Request\
      console.log(`Store: Request inicial m ${sensorId} de ${hours}hs`);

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
        // setIsLoading(false);
        // setErrorRequest(true);
        set({
          isLoading: false,
          errorRequest: false,
        });
        console.warn("Initial data is empty or undefined.");
        return;
      }
      // Procesar los datos para extraer fechas y valores
      const fechasArray = initialData.fecha_medida;
      const tormentaArray = initialData.tiempo_tormenta_ajustado;
      const buenoArray = initialData.tiempo_bueno_ajustado;
      const descargasArray = initialData.canal_descargas;

      console.log("Largo de Fechas: ", fechasArray.length);

      //   Caso que la data inical sea vacia
      if (fechasArray.length === 0) {
        console.warn("Data inicial vacia.");
        // setIsLoading(false);
        set({ isLoading: false });
        const fecha_actual = new Date();
        console.warn(`Defaulteando la fecha a `, fecha_actual.toISOString());
        // setUltimaFecha(fecha_actual.toISOString());
        set({ ultimaFecha: fecha_actual.toISOString() });

        //  Caso que tengo datos
      } else {
        // este else capaz que se peude revertir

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
        // aca hacer lo mismo con temperatura y rpm

        // Actualizo los estados
        set({
          ultimaFecha: fechasArray[fechasArray.length - 1],
          dataGrafico: {
            listaFechas: fechasArray.slice(-MAX_SLICE),
            listaTiempoBueno: buenoArrayProcesadas.slice(-MAX_SLICE),
            listaTiempoTormenta: tormentaArrayProcesadas.slice(-MAX_SLICE),
            listaDescargas: descargasArrayProcesadas.slice(-MAX_SLICE),
          },
        });
      }
      setIsLoading(false);

      // llamo el onReady para volver a habilitar los botones
      // onReady?.();
    } catch (error) {
      // setErrorRequest(true);
      // setIsLoading(false);
      // onReady?.();
      console.error("Error fetching initial data:", error);
    }
    console.log("Store: datos nuevos:");
  },
}));

export default useSensorDatosStore;
