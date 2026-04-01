import { create } from "zustand";
import axios from "axios";

import { API_IDS_ACTIVAS, API_SEMAFOROS } from "../utils/ApiTypes";

const useSemaforoStore = create((set, get) => ({
  idsActivas: [],
  listaDatosSemaforos: [],

  isLoadingAPI: false,
  isLoadingPolling: false,
  errorRequest: false,

  pollingIntervalId: null,

  /**----------------------------- FUNCIÓN SEPARADA */
  fetchSemaforos: async () => {
    const { isLoadingAPI, isLoadingPolling } = get();

    // Evita superponer llamadas
    if (isLoadingAPI || isLoadingPolling) {
      console.warn(
        "Semaforo> Polling ya en curso o API cargando, no iniciar nuevo fetch."
      );
      return;
    }

    // Seteamos flag
    set({ isLoadingPolling: true });

    try {
      // console.log("Semaforo> Fetch de semáforos");

      const response = await axios.get(API_SEMAFOROS);
      const nuevosDatos = response.data;

      console.log("Semaforos> Datos: ", nuevosDatos);

      set({
        listaDatosSemaforos: nuevosDatos,
      });
    } catch (err) {
      set({ errorRequest: true });
      console.error("Error en fetchSemaforos:", err);
    } finally {
      set({ isLoadingPolling: false });
    }
  },

  /**----------------------------- POLLING */
  startPollingSemaforos: () => {
    const intervalId = setInterval(() => {
      get().fetchSemaforos(); // ⬅️ ahora solo llama la función separada
    }, 5000);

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

export default useSemaforoStore;
