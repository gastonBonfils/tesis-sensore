import { Box, TextField, Typography, Button, Tabs, Tab } from "@mui/material";
import { useState } from "react";

import ReactEcharts from "echarts-for-react";

import {
  COLOR_BUENO,
  COLOR_DESCARGAS,
  COLOR_TORMENTA,
} from "../../utils/Colores";

const GraficoAjustesLibres = ({ pares, tipo }) => {
  // Arreglo final: [[x0, y0], [x1, y1], ...]
  console.log("Grafico ajustes libre> ", pares, tipo);

  let color, minY, maxY, nombreEje;

  if (tipo === "tormenta") {
    color = COLOR_TORMENTA;
    nombreEje = "Campo Tormenta";
    minY = -30000;
    maxY = 30000;
  } else if (tipo === "bueno") {
    color = COLOR_BUENO;
    nombreEje = "Campo Bueno";
    minY = -3000;
    maxY = 3000;
  } else {
    return;
  }
  const options = {
    // el title capaz lo pasamos a la sidebar
    // title: {
    //   text: `Sensor ${sensorId}`,
    // },

    // toolbox son los botones de arriba a la derecha
    toolbox: {
      feature: {
        dataZoom: {
          // yAxisIndex:
        },
        // restore: {
        //   title: "reset zoom",
        // },
        saveAsImage: {},
      },
    },
    legend: {
      // enabled: true,
    },

    // barrita de zoom
    dataZoom: [
      {
        type: "slider",
        // start: 0,
        // end: 10,
      },
      {
        type: "inside",
        xAxisIndex: [0],
      },
    ],
    // tooltip es lo que se muestra cuando pasas la manito
    tooltip: {
      trigger: "axis",
      // position: function (pt) {
      //   return [pt[0], "10%"];
      // },
      formatter: function (params) {
        const [x, y] = params[0].value;
        const xVal = x != null ? x.toFixed(2) : "-";
        const yVal = y != null ? y.toFixed(2) : "-";
        return `x: ${xVal} mV<br/>y: ${yVal} V/m`;
      },
    },

    xAxis: [{}],

    yAxis: [
      {
        //eje 0
        //eje izq TIEMPO TORMENTA
        id: 0,
        name: nombreEje,
        nameTextStyle: {
          color: color,
        },
        axisLabel: {
          formatter: `{value}`,
          color: color,
        },
        min: minY,
        max: maxY,
        // interval: 100, // opcional, ajusta la separación de marcas
      },
    ],

    series: [
      /**
       * Acá declaramos "las lineas"
       * La primera es el tiempo tormenta ajustado (SACAR EL AJUSTADO)
       * y le decimos que tome la data que declaramos arriba en los useEffect
       * Le pasamos nombre, data, colorcito y que eje usar
       */
      {
        name: nombreEje,
        type: "line",
        symbol: "none",
        data: pares,

        color: color,

        connectNulls: false,
      },
    ],
  };

  return (
    <Box>
      <Typography variant="h6">Gráfico de Ajustes</Typography>

      <Box height={600}>
        <ReactEcharts
          option={options}
          className="react_for_echarts"
          style={{ width: "100%", height: "100%" }}
        />
      </Box>
    </Box>
  );
};

export default GraficoAjustesLibres;

import React from "react";
// Memoizado
export const GraficoAjustesMemo = React.memo(({ pares, tipo }) => {
  console.log("Renderizando gráfico:", tipo);
  return <GraficoAjustesLibres pares={pares} tipo={tipo} />;
});
