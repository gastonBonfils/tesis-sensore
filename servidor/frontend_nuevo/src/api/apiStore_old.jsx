import { create } from "zustand";
import axios from "axios";

import {
  API_ENDPOINT_FORMATTED_DESDE,
  API_ENDPOINT_FORMATTED_HOURS,
  API_ENDPOINT_DATOS_LAST_N_HOURS,
  API_ENDPOINT_DATOS_BETWEEN_DATES,
  API_ENDPOINT_DATOS_SINCE_FECHA_RECIBIDON,
} from "../utils/ApiTypes";

const EST_POR_MINUTO = 40;

const useSensorDatosStore = create((set, get) => ({
  /** Que es este modulo y como funciona???
   * Este archivo usa la libreria zustand para "centralizar" los datos
   * de manera tal que en RealTimeView.jsx use el fetch inicial
   * y el polling para pedir todos los datos de pecho y pasarlos a cada componete
   * que lo necesite.
   *
   *
   *
   */

  // "configuracion del store"
  // Setear las horas cuando hay que "resetear" el store
  selectedHours: 12,
  // MAX_SLICE: get({ selectedHours }) * 60 * EST_POR_MINUTO,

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

  dataInterval: {
    // hora_1: {
    //   max_tb: null,
    //   max_tt: null,
    //   min_tb: null,
    //   min_tt: null,
    // },
    // horas_12: {
    //   max_tb: null,
    //   max_tt: null,
    //   min_tb: null,
    //   min_tt: null,
    // },
    // mins_10: {
    //   max_tb: null,
    //   max_tt: null,
    //   min_tb: null,
    //   min_tt: null,
    // },
  },

  dataControl: {},
  hora_arranque: null,

  // Ultima fecha para el polling
  ultimaFecha: null,
  // Flag de isLoadingAPI
  // esta flag funciona mas como un "isLoadingInitialRequest"
  isLoadingAPI: false,
  // flag para isLoading del polling
  isLoadingPolling: false,

  errorRequest: false,

  fetchInitialData: async (sensorId, hours) => {
    const API_SENSOR_FORMATTED_HOURS = `${API_ENDPOINT_FORMATTED_HOURS}/${sensorId}`;

    // restemaos los datos y seteamos para el fetch
    set({
      // Control
      isLoadingAPI: true,
      errorRequest: false,
      // Datos
      rawData: [],
      dataGrafico: [],
      dataTempRpm: [],
      // Datos para polling
      selectedHours: hours,
      selectedSensorId: sensorId,
    });
    // console.log("data pedida?");

    // Seteo de constantes de hora
    const MAX_SLICE = hours * 60 * EST_POR_MINUTO;

    try {
      // Request\
      console.log(`Store> Request inicial m ${sensorId} de ${hours}hs`);

      const response = await axios.get(API_SENSOR_FORMATTED_HOURS, {
        params: {
          last_hours: hours,
        },
      });

      // seteo acá la data inicial
      const initialData = response.data;
      console.log("Store> Data INICIAL recibida ", initialData);
      // no debería suceder que la data sea vacía pero si
      // podría ser que los datos internos lo sean
      if (!initialData || initialData.length === 0) {
        set({
          isLoadingAPI: false,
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
      const tempArray = initialData.temp_interna;
      const rpmArray = initialData.rpm;
      const intervalData = initialData.interval_data;
      const controlData = initialData.control_info;

      console.log("Store> Largo de Fechas: ", fechasArray.length);

      //   Caso que la data inical sea vacia
      if (fechasArray.length === 0) {
        console.warn("Data inicial vacia.");

        set({ isLoadingAPI: false });

        // Actualizamos la ultima fecha a la fecha actual
        // ya que la data es vacia
        const fecha_actual = new Date();
        console.warn(`Defaulteando la fecha a `, fecha_actual.toISOString());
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
        const tempArrayProcesadas = fechasArray.map((fecha, i) => [
          fecha,
          tempArray[i],
        ]);
        const rpmArrayProcesadas = fechasArray.map((fecha, i) => [
          fecha,
          rpmArray[i],
        ]);
        // FALTA: control capaz

        // Actualizo los estados
        set({
          ultimaFecha: fechasArray[fechasArray.length - 1],
          // Actualizo data de grafico
          dataGrafico: {
            listaFechas: fechasArray.slice(-MAX_SLICE),
            listaTiempoBueno: buenoArrayProcesadas.slice(-MAX_SLICE),
            listaTiempoTormenta: tormentaArrayProcesadas.slice(-MAX_SLICE),
            listaDescargas: descargasArrayProcesadas.slice(-MAX_SLICE),
          },
          // Actualizo data de temp y rpm
          dataTempRpm: {
            listaTemp: tempArrayProcesadas.slice(-MAX_SLICE),
            listaRpm: rpmArrayProcesadas.slice(-MAX_SLICE),
          },
          // data intervalo
          dataInterval: intervalData, //esto de tener los nombrees al reves...

          dataControl: controlData,
          hora_arranque: controlData.hora_arranque,
        });
      }
      set({ isLoadingAPI: false });

      // llamo el onReady para volver a habilitar los botones
      // ESTO SE PUEDE CAMBIAR CON EL ISLOADING Y UN POCO DE LOGICA
      // onReady?.();
    } catch (error) {
      // setErrorRequest(true);
      // setisLoadingAPI(false);
      // onReady?.();
      set({
        isLoadingAPI: false,
        errorRequest: true,
      });
      console.error("Error fetching initial data:", error);
    }
    // console.log("Store: datos nuevos:");
  },

  /** ZONA DE POLLING */
  pollingIntervalId: null,
  startPolling: (sensorId) => {
    const intervalId = setInterval(async () => {
      // chequeo de si hay un polling en curso
      const { isLoadingAPI, isLoadingPolling } = get();

      if (isLoadingAPI || isLoadingPolling) {
        console.warn(
          "Polling ya en curso o API cargando, no iniciar nuevo polling."
        );
        return;
      }

      //DECLARO ENDPOINT
      const API_SENSOR_FORMATTED_DESDE = `${API_ENDPOINT_FORMATTED_DESDE}/${sensorId}`;

      // Calculamos el max slice, donde selectedHours es la hora que le
      // pasamos por el fetch inicial, las cuales son las horas
      //  "maximas que estamos viendo"
      const { selectedHours } = get();
      const MAX_SLICE = selectedHours * 60 * EST_POR_MINUTO;

      //obtenemos ultima fecha.
      // Si es el primer polling será la obtenida en el fetch inicial
      // // (si la data era vacia entonces es la fecha "actual")
      // Si no, será la obtenida por el polling anterior
      const { ultimaFecha, dataGrafico } = get();

      // if (!ultimaFecha) return;

      // La pasamos a formato
      const fechaOriginal = new Date(ultimaFecha);
      const fechaAPedir = new Date(fechaOriginal.getTime() + 1000); // +1 seg

      // ponemos la flag
      set({ isLoadingPolling: true });

      try {
        console.log(
          `Store> Polling de molino ${sensorId} desde ${fechaAPedir.toISOString()} RESTAR 3 HORAS`
        );
        // Hacemos la request con la truchada de restarle 3 hs
        const response = await axios.get(API_SENSOR_FORMATTED_DESDE, {
          params: {
            hora_inicio: fechaAPedir - 3 * 60 * 60 * 1000,
          },
        });

        const nuevosDatos = response.data;

        console.log("Store> Datos de Polling:  ", nuevosDatos);

        const nuevasFechas = nuevosDatos.fecha_medida;

        if (!nuevasFechas || nuevasFechas.length === 0) {
          console.warn("No hay nuevos datos");
          set({
            isLoadingPolling: false,
            errorRequest: false,
          });
          return;
        }

        // Procesamos los nuevos datos para extraer fechas y valores
        const tormentaArray = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevosDatos.tiempo_tormenta_ajustado[i],
        ]);
        const buenoArray = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevosDatos.tiempo_bueno_ajustado[i],
        ]);
        const descargasArray = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevosDatos.canal_descargas[i],
        ]);
        const tempArray = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevosDatos.temp_interna[i],
        ]);
        const rpmArray = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevosDatos.rpm[i],
        ]);

        const intervalData = nuevosDatos.interval_data;
        const controlData = nuevosDatos.control_info;

        // actualizamos el store con los nuevos datos
        set((state) => ({
          errorRequest: false,
          ultimaFecha: nuevasFechas[nuevasFechas.length - 1],
          // Actualizamos data de grafico
          dataGrafico: {
            listaFechas: [
              ...state.dataGrafico.listaFechas,
              ...nuevasFechas,
            ].slice(-MAX_SLICE),
            listaTiempoBueno: [
              ...state.dataGrafico.listaTiempoBueno,
              ...buenoArray,
            ].slice(-MAX_SLICE),
            listaTiempoTormenta: [
              ...state.dataGrafico.listaTiempoTormenta,
              ...tormentaArray,
            ].slice(-MAX_SLICE),
            listaDescargas: [
              ...state.dataGrafico.listaDescargas,
              ...descargasArray,
            ].slice(-MAX_SLICE),
          },
          // Actualizamos data de temp y rpm
          dataTempRpm: {
            listaTemp: [...state.dataTempRpm.listaTemp, ...tempArray].slice(
              -MAX_SLICE
            ),
            listaRpm: [...state.dataTempRpm.listaRpm, ...rpmArray].slice(
              -MAX_SLICE
            ),
          },
          // Actualizamos data de intervalo
          dataInterval: intervalData,

          dataControl: controlData,
          hora_arranque: controlData.hora_arranque,
        }));
      } catch (err) {
        set({
          // isLoadingAPI: false,
          errorRequest: true,
        });
        console.error("Error en polling:", err);
      } finally {
        // finalizamos el polling
        set({ isLoadingPolling: false });
      }
    }, 5000); // cada 5 segundos

    set({ pollingIntervalId: intervalId });
  },
  stopPolling: () => {
    const { pollingIntervalId } = get();
    if (pollingIntervalId) {
      clearInterval(pollingIntervalId);
      set({ pollingIntervalId: null });
    }
  },
}));

export default useSensorDatosStore;
