import React from 'react';
import { createRoot } from 'react-dom/client';
import { AdminApp } from './features/admin/AdminApp';
import './styles.css';

createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <AdminApp />
  </React.StrictMode>
);
