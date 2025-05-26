import React, { useState } from "react";
import "./BarraCarga.css";

const BarraCarga = () => {
  const [porcentaje, setPorcentaje] = useState(45);

  const calcularAlturas = (porcentaje) => {
    let verde = 0,
      amarillo = 0,
      rojo = 0;

    if (porcentaje <= 33.33) {
      verde = (porcentaje / 33.33) * 100;
    } else if (porcentaje <= 66.66) {
      verde = 100;
      amarillo = ((porcentaje - 33.33) / 33.33) * 100;
    } else {
      verde = 100;
      amarillo = 100;
      rojo = ((porcentaje - 66.66) / 33.33) * 100;
    }

    return { verde, amarillo, rojo };
  };

  const { verde, amarillo, rojo } = calcularAlturas(porcentaje);

  return (
    <div>
      <input
        type="range"
        min="0"
        max="100"
        value={porcentaje}
        onChange={(e) => setPorcentaje(Number(e.target.value))}
      />
      <span>{porcentaje}%</span>

      <div className="barra">
        <div className="segmento fondo-rojo">
          <div className="relleno rojo" style={{ height: `${rojo}%` }}></div>
        </div>
        <div className="segmento fondo-amarillo">
          <div
            className="relleno amarillo"
            style={{ height: `${amarillo}%` }}
          ></div>
        </div>
        <div className="segmento fondo-verde">
          <div className="relleno verde" style={{ height: `${verde}%` }}></div>
        </div>
      </div>
    </div>
  );
};

export default BarraCarga;
