import { create } from "zustand";
import axios from "axios";

import {
  API_ENDPOINT_DATOS_LAST_N_HOURS,
  API_ENDPOINT_DATOS_SINCE_FECHA_RECIBIDO,
} from "../utils/ApiTypes";

function combinarFechaDato(fechas, datos) {
  if (fechas.length !== datos.length) {
    throw new Error("Los arrays deben tener la misma longitud");
  }

  return fechas.map((fecha, i) => [fecha, datos[i]]);
}

const EST_POR_MINUTO = 60;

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
  // pollingRate: 5000 //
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
    listaTiempoBuenoAjustado: [],
    listaTiempoTormentaAjustado: [],
  },

  // Datos de temp/rpm
  dataTempRpm: {
    listaTemp: [],
    listaRpm: [],
    listaVoltaje: [],
  },

  //esto queda comentado porque no lo hago explicito aca, sino que guardo
  //tal cual el objeto que recibo desde el server, que de casualidad es asi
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
    const API_SENSOR_FORMATTED_HOURS = `${API_ENDPOINT_DATOS_LAST_N_HOURS}/${sensorId}`;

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
      const fechasRecibidosArray = initialData.fecha_recibido;

      console.log("Store> Largo de Fechas: ", fechasArray.length);

      //   -- Caso que la data inical sea vacia ----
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
        // // y ademas hacer el slice para los que se muestran en el gráfico
        // const tiempoBuenoProcesado = combinarFechaDato(
        //   fechasArray,
        //   initialData.tiempo_bueno
        // ).slice(-MAX_SLICE);
        // const tiempoTormentaProcesado = combinarFechaDato(
        //   fechasArray,
        //   initialData.tiempo_tormenta
        // ).slice(-MAX_SLICE);
        // const tiempoBuenoAjustadoProcesado = combinarFechaDato(
        //   fechasArray,
        //   initialData.tiempo_bueno_ajustado
        // ).slice(-MAX_SLICE);
        // const tiempoTormentaAjustadoProcesado = combinarFechaDato(
        //   fechasArray,
        //   initialData.tiempo_tormenta_ajustado
        // ).slice(-MAX_SLICE);
        // const descargasProcesado = combinarFechaDato(
        //   fechasArray,
        //   initialData.canal_descarga
        // ).slice(-MAX_SLICE);

        // // Procesado de rpm-temp-voltaje
        // const rpmProcesado = combinarFechaDato(
        //   fechasArray,
        //   initialData.rpm
        // ).slice(-MAX_SLICE);
        // const tempProcesado = combinarFechaDato(
        //   fechasArray,
        //   initialData.temp_interna
        // ).slice(-MAX_SLICE);
        // const voltajeProcesado = combinarFechaDato(
        //   fechasArray,
        //   initialData.voltaje_bateria
        // ).slice(-MAX_SLICE);

        // DEBE EXISTIR UNA MEJOR MANERA PERO ANDO CON 0.0 NEURONAS

        // --- Obtener la última fecha de fechasRecibidosArray ---
        const ultimaFechaRecibida = fechasRecibidosArray.reduce(
          (max, curr) => (new Date(curr) > new Date(max) ? curr : max),
          fechasRecibidosArray[0]
        );

        set({
          ultimaFecha: ultimaFechaRecibida,
          dataGrafico: {
            listaFechas: fechasArray.slice(-MAX_SLICE),
            //normales
            listaTiempoBueno: combinarFechaDato(
              fechasArray,
              initialData.tiempo_bueno
            ).slice(-MAX_SLICE),
            listaTiempoTormenta: combinarFechaDato(
              fechasArray,
              initialData.tiempo_tormenta
            ).slice(-MAX_SLICE),
            listaDescargas: combinarFechaDato(
              fechasArray,
              initialData.canal_descarga
            ).slice(-MAX_SLICE),
            //ajustados
            listaTiempoBuenoAjustado: combinarFechaDato(
              fechasArray,
              initialData.tiempo_bueno_ajustado
            ).slice(-MAX_SLICE),
            listaTiempoTormentaAjustado: combinarFechaDato(
              fechasArray,
              initialData.tiempo_tormenta_ajustado
            ).slice(-MAX_SLICE),
          },
          // Actualizo data de temp, rpm, voltaje
          dataTempRpm: {
            listaTemp: combinarFechaDato(
              fechasArray,
              initialData.temp_interna
            ).slice(-MAX_SLICE),

            listaRpm: combinarFechaDato(fechasArray, initialData.rpm).slice(
              -MAX_SLICE
            ),
            listaVoltaje: combinarFechaDato(
              fechasArray,
              initialData.voltaje_bateria
            ).slice(-MAX_SLICE),
          },
          // data intervalo
          dataInterval: initialData.interval_data, //esto de tener los nombrees al reves...

          dataControl: initialData.control_info,
          hora_arranque: initialData.control_info.hora_arranque,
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

  /**----------------------------- ZONA DE POLLING */
  pollingIntervalId: null,
  startPolling: (sensorId, pollingRate = 1000) => {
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
      const API_SENSOR_FORMATTED_DESDE = `${API_ENDPOINT_DATOS_SINCE_FECHA_RECIBIDO}/${sensorId}`;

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
            fecha_desde_medido: fechaAPedir - 3 * 60 * 60 * 1000,
            n_hours: selectedHours,
          },
        });

        const nuevosDatos = response.data;

        console.log("Store> Datos de Polling:  ", nuevosDatos);

        const nuevasFechas = nuevosDatos.fecha_medida;
        const nuevasFechasRecibidos = nuevosDatos.fecha_recibido;
        // datos control
        const controlData = nuevosDatos.control_info;

        if (!nuevasFechas || nuevasFechas.length === 0) {
          console.warn("No hay nuevos datos");
          set({
            isLoadingPolling: false,
            errorRequest: false,

            dataControl: controlData,
            hora_arranque: controlData.hora_arranque,
          });
          return;
        }

        // Procesamos los nuevos datos para extraer fechas y valores
        const tormentaArray = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevosDatos.tiempo_tormenta[i],
        ]);
        const buenoArray = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevosDatos.tiempo_bueno[i],
        ]);
        const descargasArray = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevosDatos.canal_descarga[i],
        ]);
        //ajustados
        const tormentaAjustadoArray = combinarFechaDato(
          nuevasFechas,
          nuevosDatos.tiempo_tormenta_ajustado
        );
        const buenoAjustadoArray = combinarFechaDato(
          nuevasFechas,
          nuevosDatos.tiempo_bueno_ajustado
        );

        const tempArray = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevosDatos.temp_interna[i],
        ]);
        const rpmArray = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevosDatos.rpm[i],
        ]);

        const intervalData = nuevosDatos.interval_data;

        const ultimaFechaRecibida = nuevasFechasRecibidos.reduce(
          (max, curr) => (new Date(curr) > new Date(max) ? curr : max),
          nuevasFechasRecibidos[0]
        );
        // actualizamos el store con los nuevos datos
        set((state) => ({
          errorRequest: false,
          ultimaFecha: ultimaFechaRecibida,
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
            listaTiempoBuenoAjustado: [
              ...state.dataGrafico.listaTiempoBuenoAjustado,
              ...buenoAjustadoArray,
            ].slice(-MAX_SLICE),
            listaTiempoTormentaAjustado: [
              ...state.dataGrafico.listaTiempoTormentaAjustado,
              ...tormentaAjustadoArray,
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
    }, pollingRate); // cada 5 segundos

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
