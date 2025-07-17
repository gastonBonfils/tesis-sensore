import { create } from "zustand";
import axios from "axios";

import { API_ENDPOINT_FORMATTED_ENTRE } from "../utils/ApiTypes";

const EST_POR_MINUTO = 40;

const useSuperEntreFechas = create((set, get) => ({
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

  // MAX_SLICE: get({ selectedHours }) * 60 * EST_POR_MINUTO,

  //
  selectedHours: 1,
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
  dataTempRpmVoltaje: {
    listaTemp: [],
    listaRpm: [],
    listaVoltaje: [],
  },

  // Flag de isLoadingAPI
  // esta flag funciona mas como un "isLoadingInitialRequest"
  // esta flag funciona mas como un "isLoadingInitialRequest"
  isLoadingAPI: false,
  // flag para isLoading del polling
  isLoadingPolling: false,

  errorRequest: false,

  fetchInitialData: async (sensorId, hours) => {
    /**
     * Toma el el id
     * fecha inicio
     * y fecha fin
     */

    const API_SENSOR_FORMATTED_ENTRE = `${API_ENDPOINT_FORMATTED_ENTRE}/${sensorId}`;

    // restemaos los datos y seteamos para el fetch
    set({
      // Control
      isLoadingAPI: true,
      errorRequest: false,
      // Datos
      rawData: [],
      dataGrafico: [],
      dataTempRpmVoltaje: [],
      hora_inicio: null,
      hora_fin: null,

      selectedSensorId: sensorId,
    });
    // console.log("data pedida?");

    // Seteo de constantes de hora
    // Seteo de constantes de hora
    const MAX_SLICE = hours * 60 * EST_POR_MINUTO;

    //BLOQUE TOY TRUCHASO
    const ahora = new Date();
    const fechaInicio = new Date();
    const fechaFin = new Date();
    // --------

    try {
      // Request\
      // console.log(
      //   `Store> Request entre fechas m ${sensorId}, ${fecha_inicio} a ${fecha_fin} `
      // );

      const response = await axios.get(API_SENSOR_FORMATTED_ENTRE, {
        params: {
          hora_inicio: fechaInicio - (3 + 1) * 60 * 60 * 1000,
          hora_fin: fechaFin - 3 * 60 * 60 * 1000,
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
      // datos normalitos
      const tormentaArray = initialData.tiempo_tormenta;
      const buenoArray = initialData.tiempo_bueno;

      //OJO CON LA s SOY MEDIO INCONSISTENTEMENTE SALAME
      const descargasArray = initialData.canal_descarga;
      //datos ajustados
      const tormentaAjustadoArray = initialData.tiempo_tormenta_ajustado;
      const buenoAjustadoArray = initialData.tiempo_bueno_ajustado;
      //datos extra
      const tempArray = initialData.temp_interna;
      const rpmArray = initialData.rpm;
      const voltajeArray = initialData.voltaje_bateria;

      console.log("Store> Largo de Fechas: ", fechasArray.length);

      //   Caso que la data inical sea vacia
      if (fechasArray.length === 0) {
        console.warn("Data inicial vacia.");

        set({ isLoadingAPI: false });

        //  Caso que tengo datos
      } else {
        // este else capaz que se peude revertir

        // Ahora tengo la data inicial, hay pasarlas al formato [[]]
        // y ademas hacer el slice para los que se muestran en el gráfico

        // fechas se mantiene igual
        //Datos normales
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
        // Datos ajustados
        const tormentaAjustadoArrayProcesadas = fechasArray.map((fecha, i) => [
          fecha,
          tormentaAjustadoArray[i],
        ]);
        const buenoAjustadoArrayProcesadas = fechasArray.map((fecha, i) => [
          fecha,
          buenoAjustadoArray[i],
        ]);
        // Datos extra

        const tempArrayProcesadas = fechasArray.map((fecha, i) => [
          fecha,
          tempArray[i],
        ]);
        const rpmArrayProcesadas = fechasArray.map((fecha, i) => [
          fecha,
          rpmArray[i],
        ]);
        const voltajeArrayProcesadas = fechasArray.map((fecha, i) => [
          fecha,
          voltajeArray[i],
        ]);

        // Actualizo los estados
        set({
          ultimaFecha: fechasArray[fechasArray.length - 1],
          // Actualizo data de grafico
          dataGrafico: {
            listaFechas: fechasArray.slice(-MAX_SLICE),
            //normales
            listaTiempoBueno: buenoArrayProcesadas.slice(-MAX_SLICE),
            listaTiempoTormenta: tormentaArrayProcesadas.slice(-MAX_SLICE),
            listaDescargas: descargasArrayProcesadas.slice(-MAX_SLICE),
            //ajustados
            listaTiempoBuenoAjustado: buenoAjustadoArrayProcesadas.slice(
              -MAX_SLICE
            ),
            listaTiempoTormentaAjustado: tormentaAjustadoArrayProcesadas.slice(
              -MAX_SLICE
            ),
          },
          // Actualizo data de temp y rpm
          dataTempRpm: {
            listaTemp: tempArrayProcesadas.slice(-MAX_SLICE),
            listaRpm: rpmArrayProcesadas.slice(-MAX_SLICE),
            listaVoltaje: voltajeArrayProcesadas.slice(-MAX_SLICE),
          },
        });
      }
      set({ isLoadingAPI: false });
    } catch (error) {
      // onReady?.();
      set({
        isLoadingAPI: false,
        errorRequest: true,
      });
      console.error("Error fetching initial data:", error);
    }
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
      const API_SENSOR_FORMATTED_ENTRE = `${API_ENDPOINT_FORMATTED_ENTRE}/${sensorId}`;

      // Calculamos el max slice, donde selectedHours es la hora que le
      // pasamos por el fetch inicial, las cuales son las horas
      //  "maximas que estamos viendo"
      // const { selectedHours } = get();
      const selectedHours = 1;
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

      const fechaFin = new Date();

      // ponemos la flag
      set({ isLoadingPolling: true });

      try {
        // console.log(
        //   `Store> Polling de molino ${sensorId} desde ${fechaAPedir.toISOString()} RESTAR 3 HORAS`
        // );
        // Hacemos la request con la truchada de restarle 3 hs
        const response = await axios.get(API_SENSOR_FORMATTED_ENTRE, {
          params: {
            hora_inicio: fechaAPedir - 3 * 60 * 60 * 1000,
            hora_fin: fechaFin,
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
          nuevosDatos.tiempo_tormenta[i],
        ]);
        const buenoArray = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevosDatos.tiempo_bueno[i],
        ]);
        const tormentaAjustadoArray = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevosDatos.tiempo_tormenta_ajustado[i],
        ]);
        const buenoAjustadoArray = nuevasFechas.map((fecha, i) => [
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
        const voltajeArray = nuevasFechas.map((fecha, i) => [
          fecha,
          nuevosDatos.voltaje_bateria[i],
        ]);
        // const intervalData = nuevosDatos.interval_data;
        // const controlData = nuevosDatos.control_info;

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
            listaVoltaje: [
              ...state.dataTempRpm.listaVoltaje,
              ...voltajeArray,
            ].slice(-MAX_SLICE),
          },
          // Actualizamos data de intervalo
          // dataInterval: intervalData,

          // dataControl: controlData,
          // hora_arranque: controlData.hora_arranque,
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

export default useSuperEntreFechas;
