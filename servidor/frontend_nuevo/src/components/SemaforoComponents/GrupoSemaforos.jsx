// import BarraCarga from "./BarraCarga";
import { Box, Divider, Stack, Typography } from "@mui/material";

import React from "react";
import { useEffect, useState } from "react";
import FullSemaforo from "./FullSemaforo";
import IdCheckmark from "./IdCheckmark";

import axios from "axios";
import { API_SEMAFOROS } from "../../utils/ApiTypes";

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

  const [listaIds, setListaIds] = useState([]); // IDs de los molinos a consultar

  const [listaDatos, setListaDatos] = useState([]);

  useEffect(() => {
    const fetchDatos = async () => {
      if (listaIds.length === 0) {
        console.log(
          "Semaforo> No hay IDs seleccionados, no se realizará el polling."
        );
        return; // Si no hay IDs, no hacemos la petición
      }
      try {
        console.log(`Semaforo> Polling de semaforos...`);
        const response = await axios.get(API_SEMAFOROS, {
          params: {
            molinos: listaIds,
          },
          paramsSerializer: {
            indexes: null, // Esto evita que Axios agregue corchetes a los arrays
          },
        });

        const nuevosDatos = response.data;

        console.log("Semaforo> Datos de semáforos recibidos:", nuevosDatos);

        // Actualizamos el estado con los nuevos datos
        setListaDatos(nuevosDatos);
      } catch (error) {
        console.error("Semaforo> Error en el polling:", error);
        // setErrorRequest(true);
      }
    };

    // Llamamos a la función inmediatamente al montar
    fetchDatos();

    // Luego hacemos polling cada 15 segundos
    const interval = setInterval(fetchDatos, 15000);

    return () => clearInterval(interval); // Limpiamos el intervalo al desmontar
  }, [listaIds]);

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
      <IdCheckmark selectedIds={listaIds} onIdsChange={setListaIds} />
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-evenly",
          alignItems: "center",
          height: "100%",
          width: "100%",
        }}
      >
        {listaIds.length === 0 ? (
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
          listaDatos.map((data_molino) => (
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
