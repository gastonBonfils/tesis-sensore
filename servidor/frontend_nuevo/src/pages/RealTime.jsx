// Gráficos de los sensores a tiempo real
import { useState } from "react";
import { useParams } from "react-router-dom";

import axios from "axios";
import { API_ENDPOINT_HOURS } from "../utils/ApiTypes";
import CamposAjustadosChart from "../components/GraphComponents/BasicGraph";
import Button from "@mui/material/Button";

// const API_URL = "http://200.16.17.18:8000/mediciones/fecha/3"; // 🔹 Cambia esto por la URL real de tu API
// const API_URL = 'https://sensores-lrsr.duckdns.org/mediciones/fechas/1?hora_inicio=2025-03-11T18%3A00%3A00&hora_fin=2025-03-11T18%3A10%3A00';

// Esto sería la pagina invocando al componente de grafico
const RealTimeChart = () => {
  const { sensorId } = useParams(); // esto te da la ID desde la URL

  // Data es el bicho que tiene toda la data de la request
  // SI por ejemplo pido 1hs de datos entonces haciendo
  // data.tiempo_tormenta tengo esos datos
  // creo
  const [data, setData] = useState([]);

  // 🔹 Función para obtener datos de la API
  const fetchData = async () => {
    // realizo la request (CAMBIAR CUANTAS HORAS ESO HAY QUE DISEÑAR BIEN)
    try {
      const response = await axios.get(`${API_ENDPOINT_HOURS}/${sensorId}`, {
        params: {
          last_hours: 1,
        },
      });

      // obtengo y seteo los nuevos datos
      const newData = await response.data;

      setData(newData); //

      console.log(data);
    } catch (error) {
      console.error("Error obteniendo datos:", error);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        // height: "100vh",
      }}
    >
      <Button onClick={fetchData}>Consultar</Button>
      {/* 🔹 Botón para hacer la petición */}
      {data.length === 0 ? <div>Loading...</div> : <CamposAjustadosChart data={data} />}
    </div>
  );
};

export default RealTimeChart;
