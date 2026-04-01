import {
  MapContainer,
  TileLayer,
  useMap,
  Marker,
  Popup,
  Circle,
} from "react-leaflet";
import PaperBox from "../StyleComponentes/PaperBox";

// ESSTE IMPORT ES SUPER IMPORTANTE
import "leaflet/dist/leaflet.css";
import { Box } from "@mui/material";

const MapaMolino = () => {
  const coordenadas = [-31.438315, -64.193403]; // coord famaf
  const radio = 2000; // en metros (2km)
  const zoom = 13;

  return (
    // <PaperBox>
    <Box sx={{ width: "100%", height: "100%" }}>
      <MapContainer
        center={coordenadas}
        zoom={zoom}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          // url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        <Marker position={coordenadas}>
          {/* <Popup>¡Estoy aquí!</Popup> */}
        </Marker>
        <Circle
          center={coordenadas}
          radius={radio}
          pathOptions={{ color: "blue", fillColor: "blue", fillOpacity: 0.2 }}
        />
      </MapContainer>
      <Box />
    </Box>
    // </PaperBox>
  );
};

export default MapaMolino;
