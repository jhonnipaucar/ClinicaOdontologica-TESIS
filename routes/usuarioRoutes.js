const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');

// 1. Rutas específicas (estáticas) DEBEN ir primero
router.post('/login', usuarioController.loginUsuario);
router.put('/cambiar-password', usuarioController.actualizarPassword);

// 2. Rutas generales o dinámicas (con :id) van después
router.get('/', usuarioController.listarUsuarios);
router.post('/', usuarioController.registrarUsuario);
router.put('/:id', usuarioController.modificarUsuario);
router.delete('/:id', usuarioController.borrarUsuario);

module.exports = router;