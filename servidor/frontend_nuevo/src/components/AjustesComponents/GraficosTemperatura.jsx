import { Box, TextField, Typography, Button, Tabs, Tab } from "@mui/material";
import { useState } from "react";

import ReactEcharts from "echarts-for-react";

import {
  COLOR_BUENO,
  COLOR_DESCARGAS,
  COLOR_TORMENTA,
} from "../../utils/Colores";

function isBetween(min, val, max) {
  return val >= min && val <= max;
}

function aplicarPolinomio(x, ajuste) {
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

function aplicarAjusteTemperatura(x_canal, temperatura, ajustes_json, caso) {
  /*
    Devuelve la diferencia de aplicar el ajuste de temperatura al dato del canal.

    Si x_canal < 0 → usa "negativo", si no, "positivo".
    Busca ajustes según el `caso` (por ejemplo: "tormenta" o "tiempo_bueno").

    Devuelve:
    x_final = x_canal + (P(temp) - valor_base)   // si cae fuera del rango base
    x_final = x_canal                             // si cae dentro del rango base
  */

  // Determinar si se aplica el ajuste positivo o negativo
  const signo = x_canal < 0 ? "negativo" : "positivo";

  // Obtener ajustes de temperatura para el caso
  const ajuste_temperatura = ajustes_json[`ajuste_temperatura_${caso}`] || {};
  const parametros_signo = ajuste_temperatura[signo] || {};

  const parametros_base = parametros_signo.base || {};
  const rango_base = parametros_base.rango || [];
  const valor_base = parametros_base.valor_base;

  // Validación por si falta algo
  if (
    !Array.isArray(rango_base) ||
    rango_base.length !== 2 ||
    valor_base === undefined
  ) {
    console.warn("Ajuste de base mal definido:", parametros_base);
    return x_canal;
  }

  // Si está dentro del rango base, no se aplica ajuste
  if (isBetween(rango_base[0], temperatura, rango_base[1])) {
    return x_canal;
  }

  // Si no está en el rango base, buscamos el polinomio correspondiente
  const polinomios = parametros_signo.polinomios || [];
  let p_temp = 0;

  for (const caso_pol of polinomios) {
    const rango = caso_pol.rango;
    const parametros = caso_pol.parametros;

    if (isBetween(rango[0], temperatura, rango[1])) {
      const grado = parametros.length;
      for (let i = 0; i < grado; i++) {
        p_temp += temperatura ** (grado - (i + 1)) * parametros[i];
      }
      console.log(`${caso}: P(${temperatura}) = ${p_temp.toFixed(2)}`);
      break;
    }
  }

  // Aplicamos la corrección
  const x_final = x_canal + (p_temp - valor_base);
  return x_final;
}

function formatearTemperatura(datosCrudos) {
  const transformarBase = (base) => {
    if (!base || !base.rango) return null;
    return {
      rango: [parseFloat(base.rango.desde), parseFloat(base.rango.hasta)],
      valor_base: parseFloat(base.valorBase),
    };
  };

  const transformarPolinomios = (polis) =>
    Array.isArray(polis)
      ? polis
          .filter((p) => p && p.rango && p.coeficientes) // <- Evita nulos o incompletos
          .map((p) => ({
            rango: [parseFloat(p.rango.desde), parseFloat(p.rango.hasta)],
            parametros: p.coeficientes.map(Number),
          }))
      : [];

  return {
    negativo: {
      base: transformarBase(datosCrudos.base_negativo),
      polinomios: transformarPolinomios(datosCrudos.polinomios_negativos),
    },
    positivo: {
      base: transformarBase(datosCrudos.base_positivo),
      polinomios: transformarPolinomios(datosCrudos.polinomios_positivos),
    },
  };
}

const GraficoTemp = ({ datosGrafico, tipo }) => {
  // datos grafico en realidad son los polinomios crudos
  /**
   * tipo
   * tt = tiempo tormenta
   * tb = tiempo bueno
   * temp_tt = temperatura tormenta
   * temp_tb = temperatura bueno
   */
  // console.log(datosGrafico);
  if (!datosGrafico || datosGrafico.length === 0) return;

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
  const ajustesFormateados = formatearTemperatura(datosGrafico);

  const [valorPrueba, setValorPrueba] = useState("");
  const [temperaturaPrueba, setTemperaturaPrueba] = useState("");

  return (
    <Box>
      {/* Aquí iría el componente del gráfico, por ejemplo, usando Chart.js o cualquier otra librería */}
      <Typography variant="h6">Gráfico de Ajustes</Typography>

      <Typography variant="body1">
        Datos del gráfico: {JSON.stringify(ajustesFormateados, null, 2)}
      </Typography>
      <Box mt={2}>
        <TextField
          label="Valor de Temperatura"
          type="number"
          variant="outlined"
          size="small"
          onChange={(e) => {
            const x = parseFloat(e.target.value);
            if (!isNaN(x)) {
              const ajustado = aplicarAjusteTemperatura(
                x,
                temperaturaPrueba,
                ajustesFormateados,
                tipo
              );
              setTemperaturaPrueba(ajustado);
              // alert(`Valor ajustado: ${ajustado}`);
            }
          }}
          helperText="Ingrese un valor para calcular el ajuste"
        />
        <TextField
          label="Valor de x_canal"
          type="number"
          variant="outlined"
          size="small"
          onChange={(e) => {
            const x = parseFloat(e.target.value);
            if (!isNaN(x)) {
              const ajustado = aplicarAjusteTemperatura(
                x,
                temperaturaPrueba,
                ajustesFormateados,
                tipo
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
        <Typography variant="body1" mt={2}>
          Polinomio evaluado: {temperaturaPrueba}
        </Typography>
      </Box>

      {/* Renderizar el gráfico con los datosGrafico */}
    </Box>
  );
};

export default GraficoTemp;
