// routes/odontogramaRoutes.js
const express = require('express');
const router = express.Router();
const { agregarDiente, listarOdontograma, modificarDiente } = require('../controllers/odontogramaController');

router.post('/', agregarDiente);
// 👉 Fíjate que la ruta GET pide el id_historial
router.get('/:id_historial', listarOdontograma); 
router.put('/:id', modificarDiente);

module.exports = router;