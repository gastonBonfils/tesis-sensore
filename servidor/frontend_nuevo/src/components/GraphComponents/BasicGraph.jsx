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
import Slider from "@mui/material/Slider";
import { useState, useEffect } from "react";

const CamposAjustadosChart = ({ data }) => {
  const colorTormenta = "#FF0000";
  const colorBueno = "#0000FF";

  const get10MinuteTicks = (data) => {
    return data
      .filter((item) => new Date(item.fecha_medida).getMinutes() % 10 === 0)
      .map((item) => item.fecha_medida);
  };

  // maximo absoluto de tiempo bueno redondeando al REDONDEO mas cercano
  const redondeo = 100; //redondea al 100 mas cercano
  const maxAbsBueno =
    Math.ceil(
      Math.max(
        ...data.map((item) => Math.abs(item.tiempo_bueno_ajustado || 0))
      ) / redondeo
    ) * redondeo;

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
          // xAxisId="time_axis"
          dataKey="fecha_medida"
          ticks={get10MinuteTicks(data)}
          tickFormatter={(ts) =>
            new Date(ts).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            })
          }
          interval="equidistantPreserveStart"
          padding={{ left: 20, right: 20 }}
        />
        {/* 🔹 Eje derecho Tiempo bueno*/}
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
          stroke={colorBueno}
        />
        {/*  Línea roja en el eje derecho */}
        <Line
          type="monotone"
          dataKey="tiempo_bueno_ajustado"
          stroke={colorBueno}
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
          stroke={colorTormenta}
        />
        <Line
          type="monotone"
          dataKey="tiempo_tormenta_ajustado"
          stroke={colorTormenta}
          dot={false}
          yAxisId="left"
          name="Tiempo Tormenta"
        />
        {/* Brush es lo que permite hacer zoom */}
        <Brush dataKey="tiempo_medido" height={30} stroke="#8884d8" />

        {/* Tooltipo es que te muestre los datos cuando le pasas el mouse
        mientras que legend es el texto de abajo */}
        <Tooltip />
        <Legend />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default CamposAjustadosChart;
