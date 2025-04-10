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
import { useRef, useState, useEffect, memo } from "react";
import { API_ENDPOINT_HOURS, API_ENDPOINT_DESDE } from "../../utils/ApiTypes";
import axios from "axios";

const CamposAjustadosChart = ({ sensorId, switches }) => {
  const { ajustar, signo, descargas } = switches;

  // Inicialización de datos
  const [data, setData] = useState([]);
  // Declaro la referencia de los indices del brush
  // la inicializacion se encuentra en el primer request
  const brushIndexesRef = useRef();

  // ---------- EMPIEZA BLOQUE DE REQUEST A API ------------------
  const [isLoading, setIsLoading] = useState(false);

  // Referencia para guardar el último timestamp
  const lastTimestampRef = useRef(null);

  const API_SENSOR_HOURS = `${API_ENDPOINT_HOURS}/${sensorId}`;
  const API_SENSOR_DESDE = `${API_ENDPOINT_DESDE}/${sensorId}`;

  const getLastHourIndex = (data) => {
    if (!data || data.length === 0) return -1;

    const oneHourAgo =
      new Date(data[data.length - 1].fecha_medida).getTime() - 60 * 60 * 1000;
    for (let i = data.length - 1; i >= 0; i--) {
      const dataTime = new Date(data[i].fecha_medida).getTime();
      if (dataTime < oneHourAgo) {
        return i + 1; // Return the next index after the last one within the hour
      }
    }
    return 0; // If all data points are within the last hour
  };

  // REQUEST PARA DATOS INICIALES
  useEffect(() => {
    // hago un fetch inicial de los datos con el endpoint de última hora
    // por ahora solo pide una horita
    const fetchInitialData = async (hours) => {
      setIsLoading(true);
      try {
        // Bloque try de probar hacer la request y una banda de cosas
        const response = await axios.get(API_SENSOR_HOURS, {
          params: {
            last_hours: hours,
          },
        });
        // uso una variable de datos iniciales por las dudis
        const initialData = response.data;
        setData(initialData);

        // Inicializo los largos del brush con el tamaño de la data
        brushIndexesRef.current = {
          startIndex: getLastHourIndex(initialData),
          endIndex: initialData.length - 1,
        };

        // Guardo la última fecha medida
        if (initialData.length > 0) {
          const lastTimestamp =
            initialData[initialData.length - 1].fecha_medida;
          lastTimestampRef.current = lastTimestamp;
          console.log(lastTimestamp);
        }
      } catch (error) {
        console.error("Error obteniendo datos:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialData(12);
    // sensorId en dependencia para los cambios de pagina creo
  }, [sensorId]);

  // Acá si inicializo los indices del brush

  // FIN DE REQUEST INICIAL

  // ---------- POLLING ----------------
  //primero inicializo esta referencia para el brush
  // porque? Es necesario tener el estado del brush para saber si el usuario
  // esta haciendo zoom o no
  // comento los comentarios por las dudas
  // // en caso que este haciendo zoom -> no hacemos polling
  // // si hace zoom pero endIndex=ultimo_dato -> hacemos polling
  // ver bloque try

  {
    /* FUNCIONAMIENTO QUE ESPERAMOS (divido por casos)
    NO hay ningún tipo de zoom -> La punta derecha se pega a la derecha y la izq a la izq
    Hay zoom pero la derecha sigue pegada -> Der se pega pero izq no se mueve
        //este caso no parece sencillo
    Hay zoom sin que la derecha este pegada -> Se mantiene ese zoom 
        Capaz no hacer polling    
    
    */
  }

  // 🔹 Obtener datos nuevos cada 5 segundos
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        // console.log("Última hora ", lastTimestampRef.current);

        // Manejo de polling segun el brush
        console.log("El brush actual es ", brushIndexesRef.current);

        // obtengo la cantidad de datos (para saber el maximo endIndex)
        const oldtDataLength = data.length - 1;

        // si el endIndex es undefined, me quedo con el final
        const currentEndIndex = brushIndexesRef.current
          ? brushIndexesRef.current.endIndex
          : oldtDataLength;

        console.log(
          `oldDataLengt=${oldtDataLength} - currentEndIndex=${currentEndIndex}`
        );

        const response = await axios.get(API_SENSOR_DESDE, {
          params: {
            // Usar el último timestamp para obtener solo datos nuevos
            hora_inicio: lastTimestampRef.current,
          },
        });

        const newData = response.data;
        console.log("Nuevos datos: ", newData);
        if (newData.length > 0) {
          // Actualizar el estado con los nuevos datos
          const fusedData = [...data, ...newData];
          const uniqueData = Array.from(
            new Map(fusedData.map((item) => [item.fecha_medida, item])).values()
          );
          // const uniqueData = fusedData;
          setData(uniqueData);

          // Actualizar el último timestamp
          lastTimestampRef.current = newData[newData.length - 1].fecha_medida; // Ajusta según tu API

          //pongo el brush al final si ya estaba al final
          if (currentEndIndex === oldtDataLength) {
            console.log("Entre al if");
            // Largo de la nueva data (es un solo -1 xd)
            // const newLength = data.length + newData.length - 1;
            const newLength = uniqueData.length - 1;
            console.log("Nuevo largo ", newLength);
            brushIndexesRef.current.endIndex = newLength;
            console.log("Punta nueva = ", brushIndexesRef.current);
          }
        }
        console.log("Últimos 10 datos:", data.slice(-10));
      } catch (error) {
        console.error("Error actualizando datos:", error);
      }
    }, 5000); // 5 segundos

    return () => clearInterval(interval);
  }, [sensorId, data]);

  // --- BLOQUE DE MANEJO DE SWITCHES ---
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

  const get10MinuteTicks = (data) => {
    return data
      .filter((item) => new Date(item.fecha_medida).getMinutes() % 10 === 0)
      .map((item) => item.fecha_medida);
  };

  // data "procesada" i.e. cambiada de signo si signo==tRue
  // const processedData = data.map((item) => {
  //   if (!signo) return item;

  //   // Si signo es true, devolvemos el objeto con los valores invertidos
  //   return {
  //     ...item,
  //     tiempo_bueno: -item.tiempo_bueno,
  //     tiempo_bueno_ajustado: -item.tiempo_bueno_ajustado,
  //     tiempo_tormenta: -item.tiempo_tormenta,
  //     tiempo_tormenta_ajustado: -item.tiempo_tormenta_ajustado,
  //   };
  // });

  // useEffect(() => {
  //   brushIndexesRef.current = {
  //     startIndex: !signo ? 0 : getLastHourIndex(data),
  //     endIndex: data.length - 1,
  //   };
  // }, [signo]);

  return (
    <ResponsiveContainer width="100%" height={400}>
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
          // onChange={({ startIndex, endIndex }) => {
          //   const fechaInicio = data[startIndex]?.fecha_medida;
          //   const fechaFin = data[endIndex]?.fecha_medida;
          //   if (fechaInicio && fechaFin) {
          //     const diffMinutes = Math.floor(
          //       (new Date(fechaFin).getTime() -
          //         new Date(fechaInicio).getTime()) /
          //         (1000 * 60)
          //     );
          //     console.log("Diferencia en minutos:", diffMinutes);
          //     // minuteIntervalRef.current = Math.floor(diffMinutes);
          //     handleSliderChange(diffMinutes);
          //   }
          // }}
          // estas dos lineas mantienen los indices cuando hay polling
          startIndex={
            brushIndexesRef.current ? brushIndexesRef.current.startIndex : 0
          }
          endIndex={
            brushIndexesRef.current
              ? brushIndexesRef.current.endIndex
              : data.length - 1
          }
          // endIndex={data.length - 1}
          onChange={({ startIndex, endIndex }) => {
            // console.log(startIndex, endIndex);
            // setBrushIndexes({ startIndex, endIndex });
            brushIndexesRef.current = { startIndex, endIndex };
          }}
          tickFormatter={(i_dato) =>
            new Date(data[i_dato].fecha_medida).toLocaleTimeString([], {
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
export default CamposAjustadosChart;
