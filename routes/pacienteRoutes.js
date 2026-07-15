// routes/pacienteRoutes.js
const express = require('express');
const router = express.Router();

// 🌟 CORRECCIÓN: Agregamos listarPacientesInactivos y activarPaciente a la lista de importaciones
const { registrarPaciente, listarPacientes, listarPacientesInactivos, modificarPaciente, borrarPaciente, activarPaciente } = require('../controllers/pacienteController');

// Rutas
router.post('/', registrarPaciente);
router.get('/', listarPacientes); 

// Ruta para listar inactivos (debe ir antes de /:id)
router.get('/inactivos', listarPacientesInactivos);

router.put('/:id', modificarPaciente);    // Ruta PUT para actualizar
router.delete('/:id', borrarPaciente);    // Ruta DELETE para borrar
router.put('/:id/activar', activarPaciente); // Ruta PUT para activar/restaurar paciente

module.exports = router;