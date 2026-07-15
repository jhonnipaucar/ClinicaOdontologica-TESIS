const express = require('express');
const router = express.Router();
const { guardarOdontograma, obtenerOdontograma } = require('../controllers/odontogramaController');

// Rutas para leer y guardar el odontograma usando el ID del paciente
router.get('/:id_paciente', obtenerOdontograma);
router.post('/:id_paciente', guardarOdontograma);

module.exports = router;