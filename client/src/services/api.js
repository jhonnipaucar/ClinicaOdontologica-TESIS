import axios from 'axios';

// Creamos una instancia de Axios pre-configurada
const api = axios.create({
  // Esta debe ser la URL donde corre tu servidor de Node (Backend)
  baseURL: 'http://localhost:3000/api', 
  headers: {
    'Content-Type': 'application/json'
  }
});

export default api;