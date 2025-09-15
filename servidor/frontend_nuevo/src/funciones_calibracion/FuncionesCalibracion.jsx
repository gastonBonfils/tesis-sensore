export function ajustarValorCampo(x_canal, jsonTotal, tipo) {
  /**
   * Funcion encargda de procesar un json y aplicar el ajuste de campo
   */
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

// export function ajustarLineal

export function jsonAStringPolinomios(jsonTotal, tipo) {
  /**
   * Dado un json de ajustes y un tipo, devuelve la (lista de) string con el
   * polinomio con el que se esta ajustando el canal
   */
  if (tipo === "campoTormenta") {
    ajuste = jsonTotal.ajuste_canal_tormenta;
  } else if (tipo === "campoBueno") {
    ajuste = jsonTotal.ajuste_canal_tiempo_bueno;
  } else {
    return;
  }

  // listaStrings es de la forma [(stringRango, strinPoli), ...]
  //e.g. [("[-3000, 0]", "3x³ + 4.3x² + 0.2x + 431"), ...]
  let listaStrings = null;

  for (const caso of ajuste) {
    const [desde, hasta] = caso.rango;

    const parametros = caso.parametros;
    const grado = parametros.length;

    const stringRango = `[${desde};${hasta}]`;
    let stringPolinomio = "";

    for (let i = 0; i < grado; i++) {
      const exp = grado - (i + 1);
      const coef = parametros[i];

      // if (coef === 0) continue; // si querés ignorar coeficientes nulos

      if (stringPolinomio !== "") stringPolinomio += " + ";

      if (exp === 0) {
        stringPolinomio += `${coef}`;
      } else if (exp === 1) {
        stringPolinomio += `${coef}x`;
      } else {
        stringPolinomio += `${coef}x^${exp}`;
      }
    }
    listaStrings.push([stringRango, stringPolinomio]);

    console.log(listaStrings);
  }
  return listaStrings;
}
