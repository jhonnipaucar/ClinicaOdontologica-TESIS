// routes/pacienteRoutes.js
const express = require('express');
const router = express.Router();

// Importamos TODAS las funciones del controlador en una sola línea
const { registrarPaciente, listarPacientes, modificarPaciente, borrarPaciente } = require('../controllers/pacienteController');

// Rutas
router.post('/', registrarPaciente);
router.get('/', listarPacientes); 
router.put('/:id', modificarPaciente);    // Ruta PUT para actualizar
router.delete('/:id', borrarPaciente); // Ruta DELETE para borrar

module.exports = router;