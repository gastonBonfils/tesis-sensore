// Pagina principal donde empieza el usuario
// src/pages/Home.jsx
import React from "react";
import { Button, Box } from "@mui/material";
import { useNavigate } from "react-router-dom";

// Esta página consiste en elegir el sensor a ver
const Home = () => {
  const navigate = useNavigate();
  const [sensorId, setSensorId] = React.useState("");

  const handleInputChange = (event) => {
    setSensorId(event.target.value);
  };

  const handleRedirect = () => {
    if (sensorId) {
      navigate(`/sensor/${sensorId}`);
    }
  };

  const renderForm = () => (
    <div style={{ margin: "20px 0" }}>
      <input
        type="text"
        placeholder="Enter Sensor ID"
        value={sensorId}
        onChange={handleInputChange}
        style={{
          padding: "10px",
          border: "1px solid #ccc",
          borderRadius: "4px",
          marginRight: "10px",
        }}
      />
      <Button variant="contained" color="secondary" onClick={handleRedirect}>
        Submit
      </Button>
    </div>
  );
  return (
    // <div style={{ textAlign: 'center', marginTop: '50px' }}>
    <Box
      sx={{
        height: "100vh", // ocupa toda la pantalla
        display: "flex",
        flexDirection: "column",
        justifyContent: "center", // centra verticalmente
        alignItems: "center", // centra horizontalmente
        textAlign: "center", // opcional: centra el texto
        px: 2, // opcional: padding horizontal para que no choque con los bordes
      }}
    >
      <h1>Welcome to the Sensor Dashboard</h1>
      <p>Please enter a Sensor ID to view its details.</p>
      {renderForm()}
    </Box>

    // </div>
  );
};
// const Home = () => {
//   return (
//     <div>
//       <h1>Hello, This is Home</h1>
//     </div>
//   );
// };

export default Home;
