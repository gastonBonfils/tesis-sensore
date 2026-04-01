import MapaMolino from "../components/MapComponentes/MapComponent";
import SuperCaja from "../components/StyleComponentes/SuperCaja";
// import { Box } from "@mui/mate/rial";
import PaperBox from "../components/StyleComponentes/PaperBox";
const MapaTest = () => {
  return (
    <SuperCaja>
      <PaperBox sx={{ height: "400px", width: "100%" }}>
        <MapaMolino />
      </PaperBox>
    </SuperCaja>
  );
};

export default MapaTest;
