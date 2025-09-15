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

function encontrarMinMax(ajuste) {
  let min = null;
  let max = null;

  for (const caso of ajuste) {
    const [desde, hasta] = caso.rango;
    if (min === null || desde < min) min = desde;
    if (max === null || hasta > max) max = hasta;
  }

  return [min, max];
}

function ajustarValor(x_canal, ajuste) {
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

function ajustarLineal(x_canal, coeficientes) {
  if (!coeficientes) {
    return x_canal;
  }
  const grado = coeficientes.length;
  let x_final = 0;

  for (let i = 0; i < grado; i++) {
    x_final += parseFloat(coeficientes[i]) * Math.pow(x_canal, grado - (i + 1));
  }

  return x_final;
}

function aplicarFullAjuste(x_canal, ajustePoli, ajusteLineal) {
  const valorAjustadoPoli = ajustarValor(x_canal, ajustePoli);
  const valorAjustadoLineal = ajustarLineal(valorAjustadoPoli, ajusteLineal);
  return valorAjustadoLineal;
}

const formatear = (datos) =>
  (datos || [])
    .filter(
      (item) =>
        item &&
        item.rango &&
        item.rango.desde != null &&
        item.rango.hasta != null &&
        Array.isArray(item.coeficientes)
    )
    .map((item) => ({
      rango: [parseFloat(item.rango.desde), parseFloat(item.rango.hasta)],
      parametros: item.coeficientes.map(parseFloat),
    }));

const GraficoAjustes = ({ datosGrafico, ajusteLineal, tipo }) => {
  // datos grafico en realidad son los polinomios crudos
  // ajuste lineal es el ajuste lineal, llegan como
  // {"coeficientes": ["124", "2"]}
  /**
   * tipo
   * tt = tiempo tormenta
   * tb = tiempo bueno
   * temp_tt = temperatura tormenta
   * temp_tb = temperatura bueno
   */
  // console.log(datosGrafico);
  if (!datosGrafico || datosGrafico.length === 0) return;
  console.log("datosGrafico", datosGrafico);
  console.log("ajusteLineal", ajusteLineal);

  // SETEO DE COSAS SEGUN EL TIPO
  let color;
  let nombreEje;
  if (tipo === "tt" || tipo === "temp_tt") {
    color = COLOR_TORMENTA;
    nombreEje = "Tiempo tormenta [V/m]";
  } else if (tipo === "tb" || tipo === "temp_tb") {
    color = COLOR_BUENO;
    nombreEje = "Tiempo bueno [V/m]";
  }

  // Formatear los datos para el gráfico
  const ajustesFormateados = formatear(datosGrafico);

  const [valorPrueba, setValorPrueba] = useState("");

  // encontrar min max
  const [minX, maxX] = encontrarMinMax(ajustesFormateados);
  console.log("minX, maxX", minX, maxX);

  // Generar datos para el gráfico
  // const mv_values = linspace(-3000, 3000, 6000);
  const mv_values = linspace(minX, maxX, 6000);

  const adjusted_values = mv_values.map((mv) =>
    aplicarFullAjuste(mv, ajustesFormateados, ajusteLineal.coeficientes)
  );

  // Arreglo final: [[x0, y0], [x1, y1], ...]
  const pares = mv_values.map((mv, i) => [mv, adjusted_values[i]]);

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
      {/* Aquí iría el componente del gráfico, por ejemplo, usando Chart.js o cualquier otra librería */}
      <Typography variant="h6">Gráfico de Ajustes</Typography>

      <Typography variant="body1">
        Datos del gráfico: {JSON.stringify(ajustesFormateados, null, 2)}
      </Typography>
      <Box mt={2}>
        <TextField
          label="Valor de x_canal"
          type="number"
          variant="outlined"
          size="small"
          onChange={(e) => {
            const x = parseFloat(e.target.value);
            if (!isNaN(x)) {
              const ajustado = aplicarFullAjuste(
                x,
                ajustesFormateados,
                ajusteLineal.coeficientes
              );
              setValorPrueba(ajustado);
              // alert(`Valor ajustado: ${ajustado}`);
            }
          }}
          helperText="Ingrese un valor para calcular el ajuste"
        />
        <Typography variant="body1" mt={2}>
          Valor ajustado: {valorPrueba}
        </Typography>
      </Box>

      {tipo !== "temp_tt" && tipo !== "temp_tb" && (
        <Box height={600}>
          <ReactEcharts
            option={options}
            className="react_for_echarts"
            style={{ width: "100%", height: "100%" }}
          />
        </Box>
      )}
      {/* Renderizar el gráfico con los datosGrafico */}
    </Box>
  );
};

export default GraficoAjustes;
