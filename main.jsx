import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';

// HashRouter is used (not BrowserRouter) because this PWA is often opened
// as a local static file / installed home-screen app without a server
// capable of rewriting deep-link paths. Hash routing works everywhere,
// including fully offline, with zero server configuration.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);
