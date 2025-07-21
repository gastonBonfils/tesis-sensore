import { Box, TextField, Typography, Button, Tabs, Tab } from "@mui/material";
import { useState } from "react";

import ReactEcharts from "echarts-for-react";

import {
  COLOR_BUENO,
  COLOR_DESCARGAS,
  COLOR_TORMENTA,
} from "../../utils/Colores";

function linspace(start, end, num) {
  const result = [];
  const step = (end - start) / (num - 1);
  for (let i = 0; i < num; i++) {
    result.push(start + step * i);
  }
  return result;
}

function ajustarValorCampo(x_canal, jsonTotal, tipo) {
  // console.log("jsonTotal:", jsonTotal);
  // console.log("tipo:", tipo);
  // console.log(Object.keys(jsonTotal));

  // console.log("ajuste_canal_tormenta:", jsonTotal.ajuste_canal_tormenta);
  // console.log(
  // "ajuste_canal_tiempo_bueno:",
  // jsonTotal.ajuste_canal_tiempo_bueno
  // );

  // const ajuste =
  //   tipo === "campoTormenta"
  //     ? jsonTotal.ajuste_canal_tormenta
  //     : jsonTotal.ajuste_canal_tiempo_bueno;
  let ajuste = null;
  if (tipo === "campoTormenta") {
    ajuste = jsonTotal.ajuste_canal_tormenta;
  } else if (tipo === "campoBueno") {
    ajuste = jsonTotal.ajuste_canal_tiempo_bueno;
  } else {
    return;
  }

  // console.log("ajuste elegido:", ajuste);

  let x_final = null;

  for (const caso of ajuste) {
    const [desde, hasta] = caso.rango;

    if (x_canal >= desde && x_canal <= hasta) {
      const parametros = caso.parametros;
      const grado = parametros.length;

      x_final = 0;

      for (let i = 0; i < grado; i++) {
        // grado 2: x²*a + x¹*b + x⁰*c
        x_final += parametros[i] * Math.pow(x_canal, grado - (i + 1));
      }

      break; // ya encontraste el rango correcto, no hace falta seguir
    }
  }

  // Si no se ajustó nada, devolver el valor original
  return x_final === null ? x_canal : x_final;
}

const GraficoCampoCalibracion = ({ jsonCampo, tipo }) => {
  // Arreglo final: [[x0, y0], [x1, y1], ...]
  const mv_values = linspace(-4000, 4000, 10000);
  const pares = mv_values.map((mv, i) => [
    mv,
    ajustarValorCampo(mv, jsonCampo, tipo),
  ]);

  let color,
    nombreEje,
    nombreCampo = null;

  if (tipo === "campoTormenta") {
    color = COLOR_TORMENTA;
    nombreEje = "Campo Tormenta";
  } else if (tipo === "campoBueno") {
    color = COLOR_BUENO;
    nombreEje = "Campo Bueno";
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
    ],
    // tooltip es lo que se muestra cuando pasas la manito
    tooltip: {
      trigger: "axis",
      // position: function (pt) {
      //   return [pt[0], "10%"];
      // },
      formatter: function (params) {
        // params es un array de objetos, cada uno con info de un punto
        const [x, y] = params[0].value;
        return `x: ${x.toFixed(2)} mV<br/>y: ${y.toFixed(2)} V/m`;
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
        name: "",
        type: "line",
        symbol: "none",
        data: pares,

        color: color,
        // yAxisIndex: 0,

        connectNulls: false,
      },
    ],
  };

  return (
    <Box>
      <Typography variant="h6">Gráfico de Ajustes</Typography>

      {/* <Box mt={2}>
        <TextField
          label="Valor de x_canal"
          type="number"
          variant="outlined"
          size="small"
          onChange={(e) => {
            const x = parseFloat(e.target.value);
            if (!isNaN(x)) {
              const ajustado = ajustarValor(x, ajustesFormateados);
              setValorPrueba(ajustado);
              // alert(`Valor ajustado: ${ajustado}`);
            }
          }}
          helperText="Ingrese un valor para calcular el ajuste"
        />
        <Typography variant="body1" mt={2}>
          Valor ajustado: {valorPrueba}
        </Typography>
      </Box> */}

      <Box height={800}>
        <ReactEcharts
          option={options}
          className="react_for_echarts"
          style={{ width: "100%", height: "100%" }}
        />
      </Box>

      {/* Renderizar el gráfico con los datosGrafico */}
    </Box>
  );
};

export default GraficoCampoCalibracion;
