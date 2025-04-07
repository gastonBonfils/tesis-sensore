// Gráficos de los sensores a tiempo real
import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Brush } from "recharts";

// const API_URL = "http://200.16.17.18:8000/mediciones/fecha/3"; // 🔹 Cambia esto por la URL real de tu API
const API_URL = 'https://sensores-lrsr.duckdns.org/mediciones/fechas/1?hora_inicio=2025-03-11T18%3A00%3A00&hora_fin=2025-03-11T18%3A10%3A00';

const RealTimeChart = () => {
  const [data, setData] = useState([]);
  // const [fechaInicio, setFechaInicio] = useState("2025-03-11T18:00:00"); // 🔹 Define aquí la fecha inicial
  // const [fechaFin, setFechaFin] = useState("2025-03-11T19:00:00"); // 🔹 Define aquí la fecha final

  // 🔹 Función para obtener datos de la API
  const fetchData = async () => {
    try {
      // const response = await fetch(`${API_URL}?fecha_inicio=${fechaInicio}&fecha_fin=${fechaFin}`);
      const response = await fetch(`${API_URL}`);
      const newData = await response.json();
      
      setData(newData); // 🔹 Mantiene solo 1 hora de datos

      console.log(data)
    } catch (error) {
      console.error("Error obteniendo datos:", error);
    }
  };

  return (
    <div>
      {/* 🔹 Inputs para cambiar fechas manualmente */}
      {/* <div>
        <label>Fecha Inicio: </label>
        <input type="text" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} />
      </div>
      <div>
        <label>Fecha Fin: </label>
        <input type="text" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} />
      </div> */}
      <button onClick={fetchData}>Consultar</button> 🔹 Botón para hacer la petición
      
      {/* 🔹 Gráfico */}
      <LineChart width={800} height={400} data={data}>
        {/* <CartesianGrid strokeDasharray="3 3" /> */}
        <XAxis dataKey="tiempo_medido" />
          {/* 🔹 Eje izquierdo */}
        <YAxis
          yAxisId="left"
          domain={[0, 100]} // Cambiá los valores según tu escala
          label={{ value: 'Tiempo Bueno', angle: -90, position: 'insideLeft' }}
        />

        {/* 🔹 Eje derecho */}
        <YAxis
          yAxisId="right"
          orientation="right"
          domain={[0, 50]} // Cambiá los valores según tu escala
          label={{ value: 'Tiempo Tormenta', angle: 90, position: 'insideRight' }}
        />
        <Tooltip />
        <Legend />
        {/* 🔹 Línea verde en el eje izquierdo */}
        <Line
          type="monotone"
          dataKey="tiempo_bueno"
          stroke="#4CAF50"
          dot={false}
          yAxisId="left"
        />

        {/* 🔹 Línea roja en el eje derecho */}
        <Line
          type="monotone"
          dataKey="tiempo_tormenta"
          stroke="#FF5733"
          dot={false}
          yAxisId="right"
        />
        <Brush dataKey="tiempo_medido" height={30} stroke="#8884d8" /> {/* 🔹 Zoom manual */}
      </LineChart>
    </div>
  );
};

export default RealTimeChart;
