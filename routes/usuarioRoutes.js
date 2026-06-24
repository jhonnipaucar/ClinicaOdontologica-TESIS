// routes/usuarioRoutes.js
const express = require('express');
const router = express.Router();
const { registrarUsuario, listarUsuarios, modificarUsuario, borrarUsuario } = require('../controllers/usuarioController');

// Rutas para usuarios
router.post('/', registrarUsuario);
router.get('/', listarUsuarios);
router.put('/:id', modificarUsuario);
router.delete('/:id', borrarUsuario);

module.exports = router;