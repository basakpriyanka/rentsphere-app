import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import './index.css';
import './utils/install.js';

// The single-file preview runs inside a frame with no URL paths, so it keeps routes in memory.
const Router = import.meta.env.VITE_SINGLEFILE ? MemoryRouter : BrowserRouter;
const future = { v7_relativeSplatPath: true };

createRoot(document.getElementById('root')).render(
  <Router future={future}>
    <AuthProvider>
      <App />
      <Toaster position="top-center" toastOptions={{ style: { borderRadius: 12, fontSize: 14 } }} />
    </AuthProvider>
  </Router>,
);
