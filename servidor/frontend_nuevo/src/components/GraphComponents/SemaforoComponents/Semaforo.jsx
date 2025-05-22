import PaperBox from "../../StyleComponentes/PaperBox";
import BarraCarga from "./BarraCarga";

const Semaforo = ({ visible }) => {
  // usar Visible para hacer un return en el polling
  return <PaperBox> <BarraCarga/> </PaperBox>;
};

export default Semaforo;
