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
import { useRef, useState, useEffect, memo, useImperativeHandle } from "react";
import { API_ENDPOINT_HOURS, API_ENDPOINT_DESDE } from "../../utils/ApiTypes";
import axios from "axios";

const SuperChart = ({ sensorId, switches, ref }) => {
  const { ajustar, signo, descargas } = switches;

  // Declaración de los endpoints
  const API_SENSOR_HOURS = `${API_ENDPOINT_HOURS}/${sensorId}`;
  const API_SENSOR_DESDE = `${API_ENDPOINT_DESDE}/${sensorId}`;

  // const getLastHourIndex = (data) => {
  //   if (!data || data.length === 0) return -1;

  //   const oneHourAgo =
  //     new Date(data[data.length - 1].fecha_medida).getTime() - 60 * 60 * 1000;
  //   for (let i = data.length - 1; i >= 0; i--) {
  //     const dataTime = new Date(data[i].fecha_medida).getTime();
  //     if (dataTime < oneHourAgo) {
  //       return i + 1; // Return the next index after the last one within the hour
  //     }
  //   }
  //   return 0; // If all data points are within the last hour
  // };

  const [fullData, setFullData] = useState([]);
  const [shownData, setShownData] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [errorRequest, setErrorRequest] = useState(false);

  const brushIndexesRef = useRef();
  const lastFetchedDate = useRef();

  // -- DECLARACION DE FUNCIONES IMPORANTES
  const changeShownData = (minutes) => {
    // FUNCION ENCARGADA DE HACER EL SLICE
    {
      /*
      DADO UNOS MINUTOS (y un fullData ya inicializado)
      actauliza el shownData haciendo un slice desde minutes
      o sea
      Si quiero ver los últimos 10 mins y son las 11:50
      entonces busca el dato que fecha_medida = 11:40
      y hace un slice desde ese indice

      Ademas actualiza las puntas del brush
      */
    }
    if (!fullData || fullData.length === 0) return -1;
    //dado los minutos, cambia la cantidad de datos que se muestran
    // toma en cuenta los valores de fullData
    // primero tomo la fecha actual
    const currentDate = new Date();
    console.log("Current Date:", currentDate);
    // Calcular la fecha límite basada en los minutos proporcionados
    const limitDate = new Date(currentDate.getTime() - minutes * 60 * 1000);
    console.log("Limit Date:", limitDate);

    // Encontrar el índice donde comienza la data dentro del rango
    const startIndex = fullData.findIndex(
      (d) => new Date(d.fecha_medida) > limitDate
    );
    console.log(startIndex);

    if (startIndex === -1) {
      // No hay datos en el rango
      setShownData([]);
    } else {
      // Usar slice desde el índice encontrado hasta el final
      const slicedData = fullData.slice(startIndex);
      setShownData(slicedData);
      // actualizo el brush
      changeBrushIndexes(0, slicedData.length - 1);
    }
  };

  useImperativeHandle(ref, () => ({
    changeShownData,
  }));

  // bichito para cambiar los indices
  const changeBrushIndexes = (start, end) => {
    brushIndexesRef.current = {
      startIndex: start,
      endIndex: end,
    };
  };

  // --- DECLARACION DE useEffects ---
  // useEffect que hace la request inicial (depende de sensorId)
  useEffect(() => {
    const fetchInitialData = async (hours) => {
      // función que hace la request de las últimas hours hs

      // declaro que se esta cargandando
      setIsLoading(true);

      try {
        // hago la request
        console.log("Haciendo request inicial de ", sensorId);
        const response = await axios.get(API_SENSOR_HOURS, {
          params: {
            last_hours: hours,
          },
        });

        // seteo acá la data inicial
        const initialData = response.data;
        console.log("Cant de datos: ", initialData.length);
        if (!initialData || initialData.length === 0) {
          setIsLoading(false);
          setErrorRequest(true);
          console.warn("Initial data is empty or undefined.");
          return;
        }

        setFullData(initialData); // acá debería tener las 12 hs de datos

        if (initialData.length > 0) {
          const lastTimestamp =
            initialData[initialData.length - 1].fecha_medida;
          lastFetchedDate.current = lastTimestamp;
          console.log("Última fecha del initial request: ", lastTimestamp);
        }

        setIsLoading(false);
      } catch (error) {
        // bloque de error por las dudas
        setErrorRequest(true);
        setIsLoading(true);
        console.error("Error fetching initial data:", error);
      }
    };

    fetchInitialData(12);
    // su depdencia en sensorId para que se haga en los cambios de pag
  }, [sensorId]);

  // use effect del polling

  // use effect para los brushes
  // useEffect(() => {
  //   const interval = setInterval(async () => {
  //     // console.log("El brush actual es ", brushIndexesRef.current);

  //     // obtengo la cantidad de datos (para saber el maximo endIndex)
  //     // const oldtDataLength = shownData.length - 1;

  //     // // si el endIndex es undefined, me quedo con el final
  //     // const currentEndIndex = brushIndexesRef.current
  //     //   ? brushIndexesRef.current.endIndex
  //     //   : oldtDataLength;

  //     // console.log(
  //     //   `oldDataLengt=${oldtDataLength} - currentEndIndex=${currentEndIndex}`
  //     // );

  //     const response = await axios.get(API_SENSOR_DESDE, {
  //       params: {
  //         // Usar el último timestamp para obtener solo datos nuevos
  //         hora_inicio: lastFetchedDate.current,
  //       },
  //     });
  //   }, 5000);
  // });

  useEffect(() => {
    if (signo) {
      // console.log()
      changeShownData(60);
    } else {
      changeShownData(60 * 12);
    }
    // signo para el cambio del switch CAMBIAR CAMBIAR CAMBIAR
    // isLoading para cuando estan listo los datos
  }, [signo, isLoading]);

  // SETEO DE LABELS SEGUN LOS SWITCHES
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
        ...shownData.map((item) => Math.abs(item.tiempo_bueno_ajustado || 0))
      ) / redondeo
    ) * redondeo;

  const dominioBueno = ajustar ? [-maxAbsBueno, maxAbsBueno] : [-3000, 3000];
  const dominioTormenta = ajustar ? [-30000, 30000] : [-3000, 3000];

  const nameSinAjuste = ajustar ? "" : "sin ajuste";

  const colorTormenta = "#FF0000";
  const colorBueno = "#0000FF";

  return (
    <ResponsiveContainer width="100%" height={400}>
      {/* Declaramos un gráfico tipo linea
        data={data} significa que los datos que usaremos son los uqe nos pasan
        por RealTime.jsx después de hacer la request
      */}
      <LineChart
        data={shownData}
        margin={{ top: 50, right: 20, left: 20, bottom: 0 }}
      >
        {/* Eje X como tiempo */}
        <XAxis
          // xAxisId="time_axis"
          dataKey="fecha_medida"
          // ticks={get10MinuteTicks(data)}
          ticks={[null]}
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
        {/* TIEMPO BUENO */}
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
          isAnimationActive={false}
        />
        {/* FIN DE TIEMPO BUENO
        INICIO DE TIEMPO TORMENTA */}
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
          isAnimationActive={false}
        />
        {/* /* Brush es lo que permite hacer zoom */}
        <Brush
          dataKey="tiempo_medido"
          height={30}
          stroke="#8884d8"
          startIndex={
            brushIndexesRef.current ? brushIndexesRef.current.startIndex : 0
          }
          endIndex={
            // ese 200 es una truchada por ahora
            brushIndexesRef.current ? brushIndexesRef.current.endIndex : 200
          }
          // endIndex={data.length - 1}
          onChange={({ startIndex, endIndex }) => {
            // console.log(startIndex, endIndex);
            // setBrushIndexes({ startIndex, endIndex });
            brushIndexesRef.current = { startIndex, endIndex };
          }}
          tickFormatter={(i_dato) =>
            new Date(shownData[i_dato].fecha_medida).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              hour12: false,
            })
          }
          // tickFormatter={getTickFormat()}
        />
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

// memo para evitar re-renders algo asi
export default SuperChart;
