// src/App.jsx

import React from 'react';
import { Route, createBrowserRouter, createRoutesFromElements, RouterProvider } from 'react-router-dom';
import SensorSelector from './pages/Home'


const router= createBrowserRouter([
  {
    name: "Home",
    path: "/",
    element: <SensorSelector />,
    // errorElement: <PageNotFound />,
  },
]);
function App({routes}) {

  return (
    
    <RouterProvider router={router}/>
  );
}

export default App;
