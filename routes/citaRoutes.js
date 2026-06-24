// routes/citaRoutes.js
const express = require('express');
const router = express.Router();
const { crearCita, listarCitas, modificarCita, borrarCita } = require('../controllers/citaController');

router.post('/', crearCita);
router.get('/', listarCitas);
router.put('/:id', modificarCita);
router.delete('/:id', borrarCita);

module.exports = router;