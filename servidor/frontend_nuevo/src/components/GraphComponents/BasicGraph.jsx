import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Brush,
  ResponsiveContainer,
} from "recharts";
import { useState } from "react";

const CamposChart = ({ data }) => {
  // const [tickCount, setTickCount] = useState(6); // Valor inicial

  const get10MinuteTicks = (data) => {
    return data
      .filter((item) => new Date(item.fecha_medida).getMinutes() % 10 === 0)
      .map((item) => item.fecha_medida);
  };

  // maximo absoluto de tiempo bueno redondeando al 1000 mas cercano
  const maxAbsBueno =
    Math.ceil(
      Math.max(
        ...data.map((item) => Math.abs(item.tiempo_bueno_ajustado || 0))
      ) / 500
    ) * 500;

  return (
    <ResponsiveContainer width="80%" height={400}>
      {/* Declaramos un gráfico tipo linea
        data={data} significa que los datos que usaremos son los uqe nos pasan
        por RealTime.jsx después de hacer la request
      */}
      <LineChart
        data={data}
        margin={{ top: 50, right: 20, left: 20, bottom: 0 }}
      >
        {/* Eje X como tiempo */}
        <XAxis
          dataKey="fecha_medida"
          ticks={get10MinuteTicks(data)} // Pasa tus datos aquí
          tickFormatter={(str) =>
            new Date(str).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          }
          padding={{ left: 20, right: 20 }}
        />
        {/* 🔹 Eje derecho */}
        <YAxis
          yAxisId="right"
          orientation="right"
          // domain=
          domain={[-maxAbsBueno, maxAbsBueno]}
          label={{
            value: "Tiempo Bueno [V/m]",
            angle: -90,
            position: "outsideRight",
          }}
        />
        {/*  Línea roja en el eje derecho */}
        <Line
          type="monotone"
          dataKey="tiempo_bueno_ajustado"
          stroke="#0000FF"
          dot={false}
          yAxisId="right"
          name="Tiempo Bueno"
        />
        {/*  Eje izquierdo Tiempo Tromenta*/}
        <YAxis
          yAxisId="left"
          domain={[-30000, 30000]} // ver si hacer actualizar dinamico
          label={{
            value: "Tiempo Tromenta [V/m]",
            angle: -90,
            position: "insideLeft",
          }}
        />
        <Line
          type="monotone"
          dataKey="tiempo_tormenta_ajustado"
          stroke="#FF0000"
          dot={false}
          yAxisId="left"
          name="Tiempo Tormenta"
        />
        {/* Brush es lo que permite hacer zoom */}
        <Brush
          dataKey="tiempo_medido"
          height={30}
          stroke="#8884d8"

          // tickCount={tickCount}
          // startIndex={minFechaMedida}
          // endIndex={maxFechaMedida}
          // tickFormatter={(str) =>
          //   new Date(str).toLocaleTimeString([], {
          //     hour: "2-digit",
          //     minute: "2-digit",
          //   })
          // }
        />

        {/* Tooltipo es que te muestre los datos cuando le pasas el mouse
        mientras que legend es el texto de abajo */}
        <Tooltip />
        <Legend />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default CamposChart;
