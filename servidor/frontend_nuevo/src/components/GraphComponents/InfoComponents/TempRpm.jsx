import { Box, Typography, Tooltip } from "@mui/material";

import DatoCaja from "../../StyleComponentes/DatoCaja";
import DeviceThermostatIcon from "@mui/icons-material/DeviceThermostat";
import ControlInfo from "./ControlInfo";

const TempRpm = ({
  dataTempRpm,
  isLoadingAPI,
  sensorId,
  molinoApagado,
  dataControl,
}) => {
  // const API_N_ID = `${API_ENDPOINT_ULTIMAS_N}/${sensorId}`;
  // const [tempList, setTempList] = useState([]);
  let tempList = dataTempRpm.listaTemp || [];
  let rpmList = dataTempRpm.listaRpm || [];

  if (molinoApagado) {
    tempList = [];
    rpmList = [];
  }

  return (
    // caja que contiene a todo
    <Box sx={{ flexGrow: 1, gap: 4 }}>
      {/* caja que contiene a TempRpm */}
      <Box>
        {/* Bicho temperatura */}
        <Typography variant="h6" fontWeight="bold" align="center" gutterBottom>
          Temperatura interna
        </Typography>
        {/* Tooltip permite que si le pasemos la manito nos tira toda la lista */}
        <Tooltip
          title={
            Array.isArray(tempList)
              ? tempList
                  .slice(-5)
                  .map((t) => t[1])
                  .join(", ")
              : "-"
          }
          arrow
        >
          <Box mb={3}>
            <DatoCaja valor={tempList.at(-1)?.[1] ?? "—"} />
          </Box>
        </Tooltip>

        {/* Bicho RPM */}
        <Typography variant="h6" fontWeight="bold" align="center" gutterBottom>
          RPM
        </Typography>
        <Tooltip
          title={
            Array.isArray(rpmList)
              ? rpmList
                  .slice(-5)
                  .map((t) => t[1])
                  .join(", ")
              : "-"
          }
          arrow
        >
          <Box>
            <DatoCaja valor={rpmList.at(-1)?.[1] ?? "—"} />
          </Box>
        </Tooltip>
      </Box>
      {/* Caja que contiene a control Info */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          mt: 4,
        }}
      >
        <ControlInfo dataControl={dataControl} />
      </Box>
    </Box>
  );
};

export default TempRpm;
