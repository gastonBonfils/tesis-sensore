import React from "react";

const Semaforos = ({ size = 100, color = "blue" }) => {
  const squareStyle = {
    width: `${size}px`,
    height: `${size}px`,
    backgroundColor: color,
  };

  return <div style={squareStyle}></div>;
};

export default Semaforos;
