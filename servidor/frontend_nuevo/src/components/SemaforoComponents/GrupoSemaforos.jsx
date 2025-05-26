// import BarraCarga from "./BarraCarga";
import FullSemaforo from "./FullSemaforo";

const datos = [
  { id: 1, tt: 2000, tb: 2000 },
  { id: 2, tt: 22.1, tb: 20.3 },
  { id: 3, tt: 24.5, tb: 21.0 },
  { id: 4, tt: 25.0, tb: 20.7 },
  { id: 5, tt: 23.8, tb: 19.9 },
];

const GrupoSemaforo = () => {
  /**
   * Este componente es el grupo de semáforos que se renderiza en la pagina
   * de los semáforos. Es decir, el contenedor de los semáforos.
   * Este se debe componener de los diferentes semaforos, una checklist para
   * elegirlos
   *
   * Este componente deberia hacer polling de los datos de semaforos.
   * Devolverian un json? de id, tb y tt.
   * Luego a estos elementos los mapeamos en componentes FullSemaforo
   * y los pasamos a un stack horizontal?
   *
   *
   */

  return <FullSemaforo id={1} tiempo_bueno={3000} tiempo_tormenta={10000} />;
};

export default GrupoSemaforo;
