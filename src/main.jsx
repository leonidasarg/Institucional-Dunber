import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import App from './App.jsx';
import Home from './pages/Home.jsx';
import './styles/global.css';
import { rememberCampaign } from './lib/lead.js';

document.documentElement.classList.add('js');
rememberCampaign();

// El inicio va en el paquete principal; las otras páginas se descargan recién cuando se visitan.
// Con `lazy`, el router baja la página antes de cambiar de pantalla, así la transición
// arranca con la página nueva ya lista (sin un estado de carga intermedio).
const page = (load) => () => load().then((m) => ({ Component: m.default }));

const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: 'nosotros', lazy: page(() => import('./pages/Nosotros.jsx')) },
      { path: 'compra-online', lazy: page(() => import('./pages/CompraOnline.jsx')) },
      { path: 'contacto', lazy: page(() => import('./pages/Contacto.jsx')) },
      { path: '*', element: <Home /> },
    ],
  },
]);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
