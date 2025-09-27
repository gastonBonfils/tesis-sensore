import ReactEcharts from "echarts-for-react";
import { Box, CircularProgress, Typography } from "@mui/material";

import {
  COLOR_BUENO,
  COLOR_DESCARGAS,
  COLOR_TORMENTA,
} from "../../utils/Colores";
import { connect } from "echarts";
import { useState } from "react";

import { ajustarValorCampo } from "../../funciones_calibracion/FuncionesCalibracion";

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

const rellenarNulls = ({ listaDatos, hours } = {}) => {
  if (!listaDatos || listaDatos.length === 0) {
    return [];
  }
  const listaRellena = [];
  let fecha_i = null;
  let fecha_imas1 = null;
  for (let i = 0; i < listaDatos.length - 1; i++) {
    const dato = listaDatos[i];
    fecha_i = new Date(dato[0]); // fecha del dato actual
    fecha_imas1 = new Date(listaDatos[i + 1][0]); // fecha del siguiente dato

    // ponemos el dato en lista rellena
    listaRellena.push(dato);

    // Diferencia que toleramos en secs
    const DIFF_TOLREADA = 60;
    // si su difrerencia es mayor a 1 minuto, rellenamos con nulls
    const diff = fecha_imas1 - fecha_i;
    if (diff > DIFF_TOLREADA * 1000) {
      // console.log(`Nulls> rellenando nulls entre ${fecha_i} y ${fecha_imas1}`);
      // rellenamos con nulls
      const cantidadNulls = Math.floor(diff / (DIFF_TOLREADA * 1000)) - 1; // -1 porque ya agregamos el dato actual
      for (let j = 0; j < cantidadNulls; j++) {
        // agregamos un null
        const fechaRellena = new Date(
          fecha_i.getTime() + (j + 1) * DIFF_TOLREADA * 1000
        );
        listaRellena.push([fechaRellena, null]);
      }
    }

    //seguimos con el siguiente dato
  }
  // Agregamos el último dato real
  const ultimoDato = listaDatos[listaDatos.length - 1];
  listaRellena.push(ultimoDato);

  /**Agregamos nulls desde
   * ultima fecha
   * + idle time
   * + 1/6 de tiempo seleccionado (1 h -> 10 mins, 10 mins -> 60 secs) de nulls
   *
   */

  // Primero agregamos tiempo de idle
  // const fechaUltimoDato = new Date(ultimoDato[0]);
  const ahora = new Date();
  // const diffFinal = ahora - fechaUltimoDato;

  // Subimos un null al final
  // el divisor determina que tan lejos va ese dato
  if (hours > 0) {
    const fechaRellenaFinal = new Date(
      ahora.getTime() + (hours / 20) * 60 * 60 * 1000
    );
    listaRellena.push([fechaRellenaFinal, null]);
  }
  // }

  return listaRellena;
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
const GraficoTiempoReal = ({
  dataGrafico,
  isLoading,
  sensorId,
  max_hours,
  hora_arranque,

  minTT,
  maxTT,
  minTB,
  maxTB,

  pisoDescargas,

  usarAjusteActual = false,
  ajusteActualJson = {},
}) => {
  const [usarAjuste, setUsarAjuste] = useState(true);

  const fullFechas = dataGrafico.listaFechas;
  // const dataTormenta = usarAjuste
  //   ? dataGrafico.listaTiempoTormentaAjustado
  //   : dataGrafico.listaTiempoTormenta;
  // const dataBueno = usarAjuste
  //   ? dataGrafico.listaTiempoBuenoAjustado
  //   : dataGrafico.listaTiempoBueno;
  const dataDescargas = dataGrafico.listaDescargas;
  let dataTormenta = null;
  let dataBueno = null;
  if (!usarAjuste) {
    // CAOS SIN AJUSTE
    dataTormenta = dataGrafico.listaTiempoTormenta;
    dataBueno = dataGrafico.listaTiempoBueno;
  } else if (usarAjuste && !usarAjusteActual) {
    // CASO AJUSTE SERVE
    dataTormenta = dataGrafico.listaTiempoTormentaAjustado;
    dataBueno = dataGrafico.listaTiempoBuenoAjustado;
  } else if (usarAjuste && usarAjusteActual && !isLoading) {
    // CASO AJUSTE ACTUAL
    console.log("USANDO AJUSTE ACUTAL");
    dataTormenta = dataGrafico.listaTiempoTormenta.map(([fecha, valor]) => [
      fecha,
      ajustarValorCampo(valor, ajusteActualJson, "campoTormenta"),
    ]);
    dataBueno = dataGrafico.listaTiempoBueno.map(([fecha, valor]) => [
      fecha,
      ajustarValorCampo(valor, ajusteActualJson, "campoBueno"),
    ]);
  }

  const unidadDeMedida = usarAjuste ? "V/m" : "mV";

  const fullTormentaOrdenado = Array.isArray(dataTormenta)
    ? [...dataTormenta].sort((a, b) => new Date(a[0]) - new Date(b[0]))
    : [];

  const fullBuenoOrdenado = Array.isArray(dataBueno)
    ? [...dataBueno].sort((a, b) => new Date(a[0]) - new Date(b[0]))
    : [];

  const fullDescargasOrdenado = Array.isArray(dataDescargas)
    ? [...dataDescargas].sort((a, b) => new Date(a[0]) - new Date(b[0]))
    : [];

  const fullTormenta = rellenarNulls({
    listaDatos: fullTormentaOrdenado,
    hours: max_hours,
  });
  const fullBueno = rellenarNulls({
    listaDatos: fullBuenoOrdenado,
    hours: max_hours,
  });
  const fullDescargas = rellenarNulls({
    listaDatos: fullDescargasOrdenado,
    hours: max_hours,
  });
  // ---------------------------------------------------------
  // ----------------- CONFIG DEL GRAFICO --------------------
  // ---------------------------------------------------------
  const options = {
    // el title capaz lo pasamos a la sidebar
    title: {
      text: `Sensor ${sensorId}`,
    },

    // toolbox son los botones de arriba a la derecha
    toolbox: {
      orient: "horizontal",
      tooltip: {
        // same as option.tooltip
        show: true,
        formatter: function (param) {
          return "<div>" + param.title + "</div>"; // user-defined DOM structure
        },
      },
      showTitle: false,
      feature: {
        myUsarAjuste: {
          //si osi tiene que tener el my al inicio
          show: true,
          title: usarAjuste ? "Desactivar ajuste" : "Aplicar ajuste",
          icon: "path://M16 8a8 8 0 1 1 -16 0a8 8 0 1 1 16 0z",
          iconStyle: {
            color: usarAjuste ? "#3496bdff" : "white", // color sólido de relleno
            borderColor: "black", // borde opcional
            borderWidth: 1,
          },
          onclick: function () {
            setUsarAjuste((prev) => !prev);
          },
        },
        // dataZoom: {
        //   yAxisIndex: "none",
        // },
        restore: {
          title: "Reiniciar zoom",
        },
        saveAsImage: {
          title: "Guardar como imagen",
        },
      },
    },
    legend: {
      // enabled: true,
    },

    // barrita de zoom
    dataZoom: [
      {
        // show: false,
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
        let fecha = params[0].axisValueLabel;
        let texto = `${fecha}<br/>`;

        params.forEach((serie) => {
          const valor = Math.round(serie.data[1]); // redondea el segundo elemento del array [fecha, valor]
          const unidad =
            serie.seriesName === "Descargas" ? "mV" : unidadDeMedida;
          texto += `${serie.marker} ${serie.seriesName}: ${valor} ${unidad} <br/>`;
        });

        return texto;
      },
    },

    xAxis: [
      //eje del x de tiempo
      {
        type: "time",

        labels: {
          formatter: function () {
            const axis = this.axis;
            const range = axis.max - axis.min;

            // const FIVE_MINUTES = 5 * 60 * 1000; // en milisegundos

            if (range <= 8 * 60 * 1000) {
              return new Date(this.value).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false,
              });
            } else {
              return new Date(this.value).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              });
            }
          },
        },
      },
    ],
    /**
     * EJE Y Y EL DOBLE EJE
     * Para que hay un doble eje andando se declaran dos yAxis
     * Este primer yAxis es el del tiempo tormenta
     * Esto es la config del eje por lo que solo se configuran cosas como
     * labels
     * texto
     * min y max
     */
    yAxis: [
      {
        //eje 0
        //eje izq TIEMPO TORMENTA
        id: 0,
        name: `Tiempo tormenta [${unidadDeMedida}]`,
        nameTextStyle: {
          color: COLOR_TORMENTA,
        },
        axisLabel: {
          formatter: `{value}`,
          color: COLOR_TORMENTA,
        },
        // min: -30000,
        // max: 30000,
        min: usarAjuste ? minTT : minTT / 10,
        max: usarAjuste ? maxTT : maxTT / 10,
        opposite: false, // Eje izquierdo
      },
      {
        // Eje der, tiempo bueno
        id: 1,
        name: `Tiempo bueno [${unidadDeMedida}]`,
        nameTextStyle: {
          color: COLOR_BUENO,
        },
        axisLabel: {
          formatter: `{value}`,
          color: COLOR_BUENO,
        },
        // min: Math.min(-maxAbsBueno, -200),
        // max: Math.max(maxAbsBueno, 200),
        min: minTB,
        max: maxTB,
        opposite: true, // Eje derecho
      },
      {
        //eje oculto descargas
        id: 2,
        show: false,

        title: {
          text: null,
        },
        startValue: pisoDescargas, //esto no esta andando como esperado, ver bien dsp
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
        name: "Tiempo tormenta",
        type: "line",
        symbol: "none",
        data: fullTormenta,

        color: COLOR_TORMENTA,
        yAxisIndex: 0,

        connectNulls: false,
      },
      {
        name: "Tiempo bueno",
        type: "line",
        symbol: "none",

        data: fullBueno,

        color: COLOR_BUENO,
        yAxisIndex: 1,

        connectNulls: false,
      },
      {
        name: "Descargas",
        type: "line",
        symbol: "none",

        data: fullDescargas,

        color: COLOR_DESCARGAS,
        yAxisIndex: 2,

        connectNulls: false,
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
        filter: hora_arranque === null ? "grayscale(100%)" : "none",
        opacity: hora_arranque === null ? 0.5 : 1,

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

export default GraficoTiempoReal;
