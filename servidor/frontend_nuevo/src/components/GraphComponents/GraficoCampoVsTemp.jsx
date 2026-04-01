import ReactEcharts from "echarts-for-react";
import { Box, CircularProgress, Typography } from "@mui/material";

import {
  COLOR_BUENO,
  COLOR_DESCARGAS,
  COLOR_TORMENTA,
} from "../../utils/Colores";
import { useState } from "react";

/** EXPLICACION FULL
 * En este archivo se maneja el componente de gráfico a tiempo real
 * Esto incluye
 *  Request de datos iniciales
 *  Polling de datos nuevos
 *  Cualquier juguetito que le agregue al grafico
 *
 * Primero que todo, este grafico es llamado desde RealTime (que seria la vista
 *  de todo lo relacionado al monitoreo de a tiempo real)
 * Cuando es llamado se le pasan los props
 *  sensorId: id del bicho a monitorear
 *  max_hours: cantidad de horas maximas, se pasa a traves de los botones
 *    en BotonesHoras.jsx
 *  onReady: funcion? para manejar los botones habilitados. Se llama en el
 *    request inicial nomas
 *
 *
 * El camino de los datos es
 *  Declaro los arreglos fullDATA
 *  Hago la request inicial, los escribo
 *  En cada polling, le agrego los datos nuevos
 *
 * Si tocamos un boton de los de hora, el grafico se vuelve a dibujar
 *  por lo que vuelve a pedir toda la data de nuevo
 * No es demasiado eficiente pero es a solucion mas sencilla
 *
 */

const armarDatos = ({ datosTemp, datosCampo } = {}) => {
  if (!datosTemp || !datosCampo) {
    return [];
  }

  /** Los datos son de la forma
   * [[fecha1, temp1], ...] y [[fecha1, campo1], ...]
   * quiero llevarlos a
   * [[temp1, campo1], [temp2, campo2], ...]
   *
   */

  const minLength = Math.min(datosTemp.length, datosCampo.length);

  const resultado = [];

  for (let i = 0; i < minLength; i++) {
    const temp = datosTemp[i][1]; // segundo elemento del array [fecha, temp]
    const campo = datosCampo[i][1]; // segundo elemento del array [fecha, campo]
    resultado.push([temp, campo]);
  }

  return resultado;
};

const LoadingComponent = () => {
  return (
    <Box
      sx={{
        display: "flex",
        alignContent: "center",
        justifyContent: "center",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* <PaperBox> */}
      <Typography variant="h5">Obteniendo datos...</Typography>
      <CircularProgress />
      {/* </PaperBox> */}
    </Box>
  );
};

const ErrorComponent = ({ message }) => {
  return (
    <Box
      sx={{
        display: "flex",
        alignContent: "center",
        justifyContent: "center",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* <PaperBox> */}
      <Typography variant="h5"> {message} </Typography>
      {/* <CircularProgress /> */}
      {/* </PaperBox> */}
    </Box>
  );
};
const GraficoCampoVsTemp = ({
  dataGrafico,
  dataTempRpm,
  isLoading,
  sensorId,
  max_hours,
}) => {
  const [usarAjuste, setUsarAjuste] = useState(true);

  const fullFechas = dataGrafico.listaFechas;
  const dataTormenta = usarAjuste
    ? dataGrafico.listaTiempoTormentaAjustado
    : dataGrafico.listaTiempoTormenta;
  const dataBueno = usarAjuste
    ? dataGrafico.listaTiempoBuenoAjustado
    : dataGrafico.listaTiempoBueno;
  const dataDescargas = dataGrafico.listaDescargas;
  const dataTemp = dataTempRpm.listaTemp;
  const dataRpm = dataTempRpm.listaRpm;

  // const unidadDeMedida = usarAjuste ? "V/m" : "mV";
  const unidadDeMedida = "mV";

  //   const fullRpmOrdenado = Array.isArray(dataRpm)
  //     ? [...dataRpm].sort((a, b) => new Date(a[0]) - new Date(b[0]))
  //     : [];

  //   const fullRpm = rellenarNulls({
  //     listaDatos: fullRpmOrdenado,
  //     hours: max_hours,
  //   });

  const scatterTormenta = armarDatos({
    datosTemp: dataTemp,
    datosCampo: dataTormenta,
  });

  // const scatterBueno = armarDatos({
  //   datosTemp: dataTemp,
  //   datosCampo: dataBueno,
  // });
  const scatterBueno = dataTempRpm.listaTempVsBueno;
  console.log(scatterBueno);

  // ---------------------------------------------------------
  // ----------------- CONFIG DEL GRAFICO --------------------
  // ---------------------------------------------------------
  const options = {
    animation: false, // 🔴 Desactiva todas las animaciones

    // el title capaz lo pasamos a la sidebar
    title: {
      text: `Sensor ${sensorId}`,
    },

    // toolbox son los botones de arriba a la derecha
    toolbox: {
      tooltip: {
        // same as option.tooltip
        show: true,
        formatter: function (param) {
          return "<div>" + param.title + "</div>"; // user-defined DOM structure
        },
      },
      showTitle: false,
      feature: {
        // myUsarAjuste: {
        //   show: true,
        //   title: "Alternar ajuste?",
        //   icon: "path://M16 8a8 8 0 1 1 -16 0a8 8 0 1 1 16 0z",
        //   iconStyle: {
        //     color: usarAjuste ? "#3496bdff" : "white", // color sólido de relleno
        //     borderColor: "black", // borde opcional
        //     borderWidth: 1,
        //   },
        //   onclick: function () {
        //     setUsarAjuste((prev) => !prev);
        //   },
        // },
        dataZoom: {
          // yAxisIndex: "none",
        },
        restore: {
          title: "reset zoom",
        },
        saveAsImage: {},
        // dataView: {},
        magicType: {},
      },
    },
    legend: {
      // enabled: true,
    },

    // barrita de zoom
    dataZoom: [
      {
        type: "slider",
        show: true,
        xAxisIndex: [0],
      },
      // {
      //   type: "slider",
      //   show: true,
      //   yAxisIndex: [0],
      //   fillerColor: COLOR_TORMENTA,
      // },
      {
        type: "slider",
        show: true,
        yAxisIndex: [0],
        fillerColor: COLOR_BUENO,
      },
      {
        type: "inside",
        xAxisIndex: [0],
      },
      {
        type: "inside",
        yAxisIndex: [0],
      },
      // {
      //   type: "inside",
      //   yAxisIndex: [1],
      // },
    ],
    // tooltip es lo que se muestra cuando pasas la manito
    // tooltip: {
    //   trigger: "axis",
    //   // position: function (pt) {
    //   //   return [pt[0], "10%"];
    //   // },
    //   formatter: function (params) {
    //     let fecha = params[0].axisValueLabel;
    //     let texto = `${fecha}<br/>`;

    //     params.forEach((serie) => {
    //       const valor = Math.round(serie.data[1]); // redondea el segundo elemento del array [fecha, valor]
    //       const unidad =
    //         serie.seriesName === "Descargas" ? "mV" : unidadDeMedida;
    //       texto += `${serie.marker} ${serie.seriesName}: ${valor} ${unidad} <br/>`;
    //     });

    //     return texto;
    //   },
    // },

    /**
     * EJE Y Y EL DOBLE EJE
     * Para que hay un doble eje andando se declaran dos yAxis
     * Este primer yAxis es el del tiempo tormenta
     * Esto es la config del eje por lo que solo se configuran cosas como
     * labels
     * texto
     * min y max
     */

    xAxis: {
      animation: false,
      // min: 10,
      // max: 60,
    },
    // xAxis: [
    //   //eje del x de tiempo
    //   {
    //     type: "time",

    //     labels: {
    //       formatter: function () {
    //         const axis = this.axis;
    //         const range = axis.max - axis.min;

    //         // const FIVE_MINUTES = 5 * 60 * 1000; // en milisegundos

    //         if (range <= 8 * 60 * 1000) {
    //           return new Date(this.value).toLocaleTimeString([], {
    //             hour: "2-digit",
    //             minute: "2-digit",
    //             second: "2-digit",
    //             hour12: false,
    //           });
    //         } else {
    //           return new Date(this.value).toLocaleTimeString([], {
    //             hour: "2-digit",
    //             minute: "2-digit",
    //             hour12: false,
    //           });
    //         }
    //       },
    //     },
    //   },
    // ],
    yAxis: [
      {
        // Eje der, tiempo bueno
        id: 0,
        name: `Tiempo Bueno [${unidadDeMedida}]`,
        nameTextStyle: {
          color: COLOR_BUENO,
        },
        axisLabel: {
          formatter: `{value}`,
          color: COLOR_BUENO,
        },
        // min: Math.min(-maxAbsBueno, -200),
        // max: Math.max(maxAbsBueno, 200),

        opposite: true, // Eje derecho
        animation: false,
      },
    ],
    series: [
      // {
      //   name: "Tiempo Tormenta",
      //   // type: "scatter",
      //   type: "line",
      //   symbolSize: 1,
      //   data: scatterTormenta,

      //   color: COLOR_TORMENTA,
      //   yAxisIndex: 0,

      //   animation: false,
      // },
      {
        name: "Tiempo Bueno",
        // type: "scatter",
        type: "line",
        symbol: "none",

        symbolSize: 0.2,
        data: scatterBueno,

        color: COLOR_BUENO,
        yAxisIndex: 0,

        animation: false,

        lineStyle: {
          type: "dashed", // "solid" | "dashed" | "dotted"
          width: 1, // grosor de la línea
          opacity: 0.8, // transparencia
        },
      },
    ],
  };

  // TODO: estos dos return, hacelos mas lindos (una cajita algo)
  // (o un gif de loading algo algo algo)
  if (!fullFechas && !isLoading) {
    const msgVacio =
      max_hours === 1
        ? `No hay datos en la última hora`
        : `No hay datos en las últimas ${max_hours} horas`;
    return <ErrorComponent message={msgVacio} />;
  }
  if (isLoading || !fullFechas) {
    // return <div>Loading...</div>;
    return <LoadingComponent />;
  }

  return (
    // acá simplemente devolvemos el bicho
    /*Ocupa el 100% de su espacio disponible que este espacio
     * Se lo damos bien en RealTime.jsx*/

    <Box
      sx={{
        // filter: hora_arranque === null ? "grayscale(100%)" : "none",
        // opacity: hora_arranque === null ? 0.5 : 1,

        width: "100%",
        height: "100%",
      }}
    >
      <ReactEcharts
        // ref={chartRef}
        option={options}
        className="react_for_echarts"
        style={{ width: "100%", height: "100%" }}
      />
    </Box>
  );
};

export default GraficoCampoVsTemp;
