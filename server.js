// server.js

// 1. Importación de dependencias principales
const express = require('express');
const cors = require('cors');
require('dotenv').config();


// Importamos la conexión a la base de datos
const db = require('./config/db'); 

// 2. Inicialización de la aplicación Express
const app = express();

// 3. Middlewares
app.use(cors());
app.use(express.json()); 

// 4. Ruta básica de prueba (Raíz)
app.get('/', (req, res) => {
    res.send('¡API de la Clínica Odontológica funcionando correctamente!');
});

// 5. Definición de las Rutas de la API (SIEMPRE antes del listen)
// Módulo de Pacientes
const pacienteRoutes = require('./routes/pacienteRoutes');
app.use('/api/pacientes', pacienteRoutes);

// Módulo de Usuarios (Odontólogos y Admin)
const usuarioRoutes = require('./routes/usuarioRoutes'); 
app.use('/api/usuarios', usuarioRoutes);

// Módulo de Citas Médicas
const citaRoutes = require('./routes/citaRoutes');   
app.use('/api/citas', citaRoutes);                   

// Módulo de Historial Clínico (👉 CORREGIDO: Ahora está antes del listen)
const historialRoutes = require('./routes/historialRoutes');
app.use('/api/historiales', historialRoutes);

const odontogramaRoutes = require('./routes/odontogramaRoutes');
app.use('/api/odontogramas', odontogramaRoutes);

// Módulo de Proveedores
const proveedorRoutes = require('./routes/proveedorRoutes');
app.use('/api/proveedores', proveedorRoutes);

// Módulo de Inventario
const inventarioRoutes = require('./routes/inventarioRoutes');
app.use('/api/inventario', inventarioRoutes);

// 6. Configuración del Puerto e Inicio del Servidor (SIEMPRE al final)
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
});