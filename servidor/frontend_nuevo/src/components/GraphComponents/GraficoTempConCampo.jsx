import ReactEcharts from "echarts-for-react";
import { Box, CircularProgress, Typography } from "@mui/material";

import {
  COLOR_TEMPERATURA,
  COLOR_RPM,
  COLOR_BUENO,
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
const GraficoTempConCampo = ({
  dataGrafico,
  dataTempRpm,
  isLoading,
  sensorId,
  max_hours,
}) => {
  // console.log("TempRpm> dataTempRpm:", dataTempRpm);
  const usarAjuste = false;
  // max_hours = 0;
  const fullFechas = dataGrafico.listaFechas;
  const dataTormenta = dataGrafico.listaTiempoTormenta;
  const dataBueno = dataGrafico.listaTiempoBueno;
  const dataDescargas = dataGrafico.listaDescargas;
  const dataTemp = dataTempRpm.listaTemp;
  const dataRpm = dataTempRpm.listaRpm;

  // const unidadDeMedida = usarAjuste ? "V/m" : "mV";

  // const fullFechas = ({ listaDatos: dataFechas });

  const fullTempOrdenado = Array.isArray(dataTemp)
    ? [...dataTemp].sort((a, b) => new Date(a[0]) - new Date(b[0]))
    : [];

  const fullTormentaOrdenado = Array.isArray(dataRpm)
    ? [...dataTormenta].sort((a, b) => new Date(a[0]) - new Date(b[0]))
    : [];

  const fullBuenoOrdenado = Array.isArray(dataBueno)
    ? [...dataBueno].sort((a, b) => new Date(a[0]) - new Date(b[0]))
    : [];

  const fullTemp = rellenarNulls({
    listaDatos: fullTempOrdenado,
    hours: max_hours,
  });

  const fullTormenta = rellenarNulls({
    listaDatos: fullTormentaOrdenado,
    hours: max_hours,
  });
  const fullBueno = rellenarNulls({
    listaDatos: fullBuenoOrdenado,
    hours: max_hours,
  });

  const [usarTormenta, setUsarTormenta] = useState(true);
  const campoUsado = usarTormenta ? fullTormenta : fullBueno;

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
      feature: {
        myUsarTormenta: {
          //si osi tiene que tener el my al inicio
          show: true,
          title: usarTormenta ? "Ver tiempo bueno" : "Ver tiempo tormenta",
          icon: "path://M16 8a8 8 0 1 1 -16 0a8 8 0 1 1 16 0z",
          iconStyle: {
            color: usarTormenta ? COLOR_TORMENTA : COLOR_BUENO, // color sólido de relleno
            borderColor: "black", // borde opcional
            borderWidth: 1,
          },
          onclick: function () {
            setUsarTormenta((prev) => !prev);
          },
        },
        dataZoom: {
          // yAxisIndex: "none",
        },
        restore: {
          title: "reset zoom",
        },
        saveAsImage: {},
      },
    },
    legend: {
      // enabled: true,
    },

    // barrita de zoom
    // dataZoom: [
    //   {
    //     // show: false,
    //     type: "slider",
    //     // start: 0,
    //     // end: 10,
    //   },
    // ],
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
          //   const valor = Math.round(serie.data[1]); // redondea el segundo elemento del array [fecha, valor]
          const valor = serie.data[1]; // redondea el segundo elemento del array [fecha, valor]
          const unidad = serie.seriesName === "Temperatura" ? "C" : "mV";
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
        id: 0,
        name: `Temperatura [C]`,
        nameTextStyle: {
          color: COLOR_TEMPERATURA,
        },
        axisLabel: {
          formatter: `{value}`,
          color: COLOR_TEMPERATURA,
        },
        // min: -30000,
        // max: 30000,
        min: 20,
        max: 60,
        opposite: false, // Eje izquierdo
      },
      {
        // Eje der, tiempo bueno
        id: 1,
        name: `Campo`,
        nameTextStyle: {
          color: usarTormenta ? COLOR_TORMENTA : COLOR_BUENO,
        },
        axisLabel: {
          formatter: `{value} mV`,
          color: usarTormenta ? COLOR_TORMENTA : COLOR_BUENO,
        },
        // min: Math.min(-maxAbsBueno, -200),
        // max: Math.max(maxAbsBueno, 200),
        // min: 0,
        // max: 3000,
        opposite: true, // Eje derecho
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
        name: "Temperatura",
        type: "line",
        symbol: "none",
        data: fullTemp,

        color: COLOR_TEMPERATURA,
        yAxisIndex: 0,

        connectNulls: false,
      },
      {
        name: "Campo",
        type: "line",
        symbol: "none",

        data: usarTormenta ? fullTormenta : fullBueno,

        color: usarTormenta ? COLOR_TORMENTA : COLOR_BUENO,
        yAxisIndex: 1,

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

export default GraficoTempConCampo;
