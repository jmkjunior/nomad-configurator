import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';    // <- CETTE LIGNE EST TRÈS IMPORTANTE
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);