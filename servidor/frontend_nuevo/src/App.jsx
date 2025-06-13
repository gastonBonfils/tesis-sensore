import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Home from "./pages/Home";
import RealTimeChart from "./pages/RealTimeView";
import SemaforoTest from "./testPages/SemaforoTest";
import StoreTest from "./testPages/StoreTest";
import AjustesView from "./pages/AjustesView";
import MapaTest from "./testPages/TestMapa";

const router = createBrowserRouter([
  {
    name: "Home",
    path: "/",
    element: <Home />,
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
  {
    name: "StoreTest",
    path: "/test/:sensorId",
    element: <StoreTest />,
  },
  {
    name: "Ajustes",
    path: "/ajustes",
    element: <AjustesView />,
  },
  {
    name: "Mapa",
    path: "/mapa",
    element: <MapaTest />,
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
