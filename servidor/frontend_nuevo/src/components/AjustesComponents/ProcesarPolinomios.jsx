export const procesarPolinomios = (datos) => {
  console.log("Procesando:", datos);
  /**
   * Los datos son de la forma
   * [
    {
        "grado": 1,
        "rango": {
            "desde": 0,
            "hasta": 10
        },
        "coeficientes": [
            -3.2,
            0
        ]
    },
    {
        "grado": 2,
        "rango": {
            "desde": 0,
            "hasta": 10
        },
        "coeficientes": [
            0,
            0,
            0
        ]
    },
    {
        "grado": 2,
        "rango": {
            "desde": 0,
            "hasta": 10
        },
        "coeficientes": [
            0,
            0,
            0
        ]
    }
]

  * asi por cada polinomio 
   */
  // datos.forEach((p, i) => {
  //   console.log(`Polinomio #${i + 1}`);
  //   console.log(`Grado: ${p.grado}`);
  //   console.log(`Rango: de ${p.rango.desde} a ${p.rango.hasta}`);
  //   console.log(`Coeficientes: ${p.coeficientes.join(", ")}`);

  // });
  const transformados = datos.map((p) => ({
    rango: [p.rango.desde, p.rango.hasta],
    parametros: [...p.coeficientes],
  }));

  console.log(transformados);
};
