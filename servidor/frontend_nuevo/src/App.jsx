import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import SensorSelector from "./pages/Home";
import RealTimeChart from "./pages/RealTimeView";
import SemaforoTest from "./pages/SemaforoTest";
import Layout from "./components/SidebarComponents/Layout";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />, // Layout aplicado a todas las rutas hijas
    children: [
      {
        name: "Home",
        path: "/",
        element: <SensorSelector />,
      },
      {
        name: "Sensor",
        path: "/sensor/:sensorId",
        element: <RealTimeChart />,
      },
      {
        name: "SemaforoTest",
        path: "/semaforo",
        element: <SemaforoTest />,
      },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
