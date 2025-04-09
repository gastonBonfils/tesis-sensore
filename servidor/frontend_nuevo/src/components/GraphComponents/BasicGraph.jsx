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

const CamposAjustadosChart = ({ data, switches }) => {
  const { ajustar, signo, descargas } = switches;

  // acá voy a settear los diferentes parámetros del gráfico según
  // lo que me pasén los switches. En este primer caso es según ajustar
  // queda inconsistente porque el prettier se pone la gorra
  const dataKeyBueno = ajustar ? "tiempo_bueno_ajustado" : "tiempo_bueno";
  const dataKeyTormenta = ajustar
    ? "tiempo_tormenta_ajustado"
    : "tiempo_tormenta";

  const unidadMedida = ajustar ? "[V/m]" : "[mV]";

  // maximo absoluto de tiempo bueno redondeando al REDONDEO mas cercano
  const redondeo = 100; //redondea al 100 mas cercano
  const maxAbsBueno =
    Math.ceil(
      Math.max(
        ...data.map((item) => Math.abs(item.tiempo_bueno_ajustado || 0))
      ) / redondeo
    ) * redondeo;

  const dominioBueno = ajustar ? [-maxAbsBueno, maxAbsBueno] : [-3000, 3000];
  const dominioTormenta = ajustar ? [-30000, 30000] : [-3000, 3000];

  const nameSinAjuste = ajustar ? "" : "sin ajuste";

  const colorTormenta = "#FF0000";
  const colorBueno = "#0000FF";

  // declaro los ticks inicializandolos vacios
  const [shownTicks, setShownTicks] = useState([]);

  // useEffect(() => {
  //   //aca declaro que función quiero llamar
  //   const minuteDelta = getMinuteInterval(data);
  //   const ticks = roundedTicks(data, minuteDelta);
  //   setShownTicks(ticks);
  // }, [data]);

  // const getMinuteInterval = (data) => {
  //   const minTime = new Date(
  //     Math.min(...data.map((item) => new Date(item.fecha_medida)))
  //   );
  //   const maxTime = new Date(
  //     Math.max(...data.map((item) => new Date(item.fecha_medida)))
  //   );
  //   return Math.round((maxTime - minTime) / (1000 * 60)); // Difference in minutes
  // };

  // const roundedTicks = (data, minuteDelta) => {
  //   //dado el delta de minutos, devuelve los ticks filtrados
  //   // const redondeo =
  //   if (minuteDelta < 5) {
  //     return data
  //       .filter((item) => new Date(item.fecha_medida).getSeconds() % 10 === 0)
  //       .map((item) => item.fecha_medida);
  //   } else {
  //     return data
  //       .filter((item) => new Date(item.fecha_medida).getMinutes() % 10 === 0)
  //       .map((item) => item.fecha_medida);
  //   }
  // };

  const get10MinuteTicks = (data) => {
    return data
      .filter((item) => new Date(item.fecha_medida).getMinutes() % 10 === 0)
      .map((item) => item.fecha_medida);
  };

  // data "procesada" i.e. cambiada de signo si signo==tRue
  const processedData = data.map((item) => {
    if (!signo) return item;

    // Si signo es true, devolvemos el objeto con los valores invertidos
    return {
      ...item,
      tiempo_bueno: -item.tiempo_bueno,
      tiempo_bueno_ajustado: -item.tiempo_bueno_ajustado,
      tiempo_tormenta: -item.tiempo_tormenta,
      tiempo_tormenta_ajustado: -item.tiempo_tormenta_ajustado,
    };
  });

  return (
    <ResponsiveContainer width="100%" height={400}>
      {/* Declaramos un gráfico tipo linea
        data={data} significa que los datos que usaremos son los uqe nos pasan
        por RealTime.jsx después de hacer la request
      */}
      <LineChart
        data={processedData}
        margin={{ top: 50, right: 20, left: 20, bottom: 0 }}
      >
        {/* Eje X como tiempo */}
        <XAxis
          // xAxisId="time_axis"
          dataKey="fecha_medida"
          ticks={get10MinuteTicks(data)}
          // ticks={shownTicks}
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
          domain={dominioBueno}
          label={{
            value: `Tiempo Bueno ${unidadMedida}`,
            angle: -90,
            position: "outsideRight",
          }}
          stroke={colorBueno}
        />
        {/*  Línea roja en el eje derecho */}
        <Line
          type="monotone"
          dataKey={dataKeyBueno}
          stroke={colorBueno}
          dot={false}
          yAxisId="right"
          name={`Tiempo Bueno ${nameSinAjuste}`}
        />
        {/*  Eje izquierdo Tiempo Tromenta*/}
        <YAxis
          yAxisId="left"
          domain={dominioTormenta} // ver si hacer actualizar dinamico
          label={{
            value: `Tiempo Tromenta ${unidadMedida}`,
            angle: -90,
            position: "insideLeft",
          }}
          stroke={colorTormenta}
        />
        <Line
          type="monotone"
          dataKey={dataKeyTormenta}
          stroke={colorTormenta}
          dot={false}
          yAxisId="left"
          name={`Tiempo Tormenta ${nameSinAjuste}`}
        />
        {/* Brush es lo que permite hacer zoom */}
        <Brush dataKey="tiempo_medido" height={30} stroke="#8884d8" />

        {/* Tooltipo es que te muestre los datos cuando le pasas el mouse
        mientras que legend es el texto de abajo */}
        <Tooltip />
        <Legend
          verticalAlign="top"
          onClick={(data) => {
            console.log("Clickeaste un item de la leyenda:", data);
          }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default CamposAjustadosChart;
