import { useEffect, useState } from "react";
import axios from "axios";

import { Box, Typography, Tooltip } from "@mui/material";

import PaperBox from "../../StyleComponentes/PaperBox";
import DatoCaja from "../../StyleComponentes/DatoCaja";
import { API_ENDPOINT_ULTIMAS_N } from "../../../utils/ApiTypes";
import { Route } from "react-router-dom";

const TempRpm = ({ dataTempRpm, isLoadingAPI, sensorId, molinoApagado }) => {
  // const API_N_ID = `${API_ENDPOINT_ULTIMAS_N}/${sensorId}`;
  // const [tempList, setTempList] = useState([]);
  let tempList = dataTempRpm.listaTemp || [];
  let rpmList = dataTempRpm.listaRpm || [];

  if (molinoApagado) {
    tempList = [];
    rpmList = [];
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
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
  );
};

export default TempRpm;
