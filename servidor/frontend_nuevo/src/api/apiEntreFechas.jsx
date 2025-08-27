import { create } from "zustand";
import axios from "axios";

import { API_ENDPOINT_DATOS_BETWEEN_DATES } from "../utils/ApiTypes";

const EST_POR_MINUTO = 40;

const useEntreFechas = create((set, get) => ({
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
    listaTempVsBueno: [],
  },

  // Flag de isLoadingAPI
  // esta flag funciona mas como un "isLoadingInitialRequest"
  isLoadingAPI: false,

  errorRequest: false,

  fetchData: async (sensorId, fecha_inicio, fecha_fin) => {
    /**
     * Toma el el id
     * fecha inicio
     * y fecha fin
     */

    const API_SENSOR_FORMATTED_ENTRE = `${API_ENDPOINT_DATOS_BETWEEN_DATES}/${sensorId}`;

    // restemaos los datos y seteamos para el fetch
    set({
      // Control
      isLoadingAPI: true,
      errorRequest: false,
      // Datos
      rawData: [],
      dataGrafico: [],
      dataTempRpm: [],
      hora_inicio: null,
      hora_fin: null,

      selectedSensorId: sensorId,
    });
    // console.log("data pedida?");

    // Seteo de constantes de hora
    // const MAX_SLICE = hours * 60 * EST_POR_MINUTO;

    try {
      // Request\
      console.log(
        `Store> Request entre fechas m ${sensorId}, ${fecha_inicio} a ${fecha_fin} `
      );

      const response = await axios.get(API_SENSOR_FORMATTED_ENTRE, {
        params: {
          fecha_inicio: fecha_inicio,
          fecha_fin: fecha_fin,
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

        const tempVsBuenoProcesadas = buenoArray.map((campo, i) => [
          tempArray[i],
          campo,
        ]);

        // Actualizo los estados
        set({
          ultimaFecha: fechasArray[fechasArray.length - 1],
          // Actualizo data de grafico
          dataGrafico: {
            listaFechas: fechasArray,
            //normales
            listaTiempoBueno: buenoArrayProcesadas,
            listaTiempoTormenta: tormentaArrayProcesadas,
            listaDescargas: descargasArrayProcesadas,
            //ajustados
            listaTiempoBuenoAjustado: buenoAjustadoArrayProcesadas,
            listaTiempoTormentaAjustado: tormentaAjustadoArrayProcesadas,
          },
          // Actualizo data de temp y rpm
          dataTempRpm: {
            listaTemp: tempArrayProcesadas,
            listaRpm: rpmArrayProcesadas,
            listaVoltaje: voltajeArrayProcesadas,
            listaTempVsBueno: tempVsBuenoProcesadas,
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
}));

export default useEntreFechas;
