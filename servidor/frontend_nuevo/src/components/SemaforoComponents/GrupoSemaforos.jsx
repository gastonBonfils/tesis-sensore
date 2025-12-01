// import BarraCarga from "./BarraCarga";
import { Box, Divider, Stack, Typography } from "@mui/material";

import React from "react";
import { useEffect, useState } from "react";
import FullSemaforo from "./FullSemaforo";

import axios from "axios";
import { API_SEMAFOROS } from "../../utils/ApiTypes";
import useSemaforoStore from "../../api/apiSemaforos";

import OutlinedInput from "@mui/material/OutlinedInput";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import ListItemText from "@mui/material/ListItemText";
import Select from "@mui/material/Select";
import Checkbox from "@mui/material/Checkbox";

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

// cambiar para que use ids de molinos que tengan datos
// const ids = [];

const IdCheckmark = ({ activeIds, selectedIds, onIdsChange }) => {
  // Eliminamos el estado local personName ya que no es necesario
  const ids = activeIds;
  const handleChange = (event) => {
    const { value } = event.target;

    const newIds = Array.isArray(value) ? value.map((v) => Number(v)) : [];

    onIdsChange(newIds);
  };

  return (
    <Box
      sx={{
        width: "100%",

        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <FormControl sx={{ m: 1, width: 300 }}>
        <InputLabel id="molinos-checkbox-label">Ids</InputLabel>
        <Select
          labelId="molinos-checkbox-label"
          id="molinos-checkbox-select"
          multiple
          value={selectedIds}
          onChange={handleChange}
          input={<OutlinedInput label="Molinos" />}
          renderValue={(selected) => selected.join(", ")}
          MenuProps={MenuProps}
        >
          {ids.map((id) => (
            <MenuItem key={id} value={Number(id)}>
              <Checkbox checked={selectedIds.includes(Number(id))} />
              <ListItemText primary={id} />
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
};

const GrupoSemaforo = () => {
  /**

   */

  const [idsSeleccionadas, setidsSeleccionadas] = useState([]); // IDs de los molinos a consultar

  const [listaDatos, setListaDatos] = useState([]);

  const {
    listaDatosSemaforos,

    fetchSemaforos,
    startPollingSemaforos,
    stopPolling,
  } = useSemaforoStore();

  useEffect(() => {
    // fetchIdsActivas();
    // startPollingIdsActivas();

    fetchSemaforos();

    startPollingSemaforos();

    return () => {
      // stopPollingIdsActivas();
      stopPolling();
    };
  }, [idsSeleccionadas]); // agregamos selectedHours como dependencia

  const idsUnicos = [
    ...new Set(
      listaDatosSemaforos
        .map((item) => Number(item.molino_id))
        .filter((n) => !Number.isNaN(n))
    ),
  ].sort((a, b) => a - b);

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <IdCheckmark
        activeIds={idsUnicos}
        selectedIds={idsSeleccionadas}
        onIdsChange={setidsSeleccionadas}
      />
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-evenly",
          alignItems: "center",
          height: "100%",
          width: "100%",
        }}
      >
        {idsSeleccionadas.length === 0 ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              width: "100%",
            }}
          >
            <Typography variant="h6" color="textSecondary">
              Selecciona al menos un molino para visualizar los semaforos
            </Typography>
          </Box>
        ) : (
          listaDatosSemaforos
            .filter((data_molino) =>
              idsSeleccionadas.includes(Number(data_molino.molino_id))
            )

            .map((data_molino) => (
              <FullSemaforo
                key={data_molino.molino_id}
                id={data_molino.molino_id}
                tiempo_bueno={data_molino.tiempo_bueno_ajustado}
                tiempo_tormenta={data_molino.tiempo_tormenta_ajustado}
                temperatura={data_molino.temp_interna}
                rpm={data_molino.rpm}
                hora_arranque={data_molino.hora_arranque}
                ultimo_dato={data_molino.fecha_medida}
                // data={data_molino}
              />
            ))
        )}
      </Box>
    </Box>
  );
};

export default GrupoSemaforo;
