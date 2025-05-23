import PaperBox from "../StyleComponentes/PaperBox";
// import BarraCarga from "./BarraCarga";
import Semaforo from "./Semaforo";

const GrupoSemaforo = ({ visible }) => {
  // usar Visible para hacer un return en el polling
  return <PaperBox> <Semaforo/> </PaperBox>;
};

export default GrupoSemaforo;
