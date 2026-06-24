// routes/historialRoutes.js
const express = require('express');
const router = express.Router();
const { registrarHistorial, listarHistoriales, modificarHistorial } = require('../controllers/historialController');

router.post('/', registrarHistorial);
router.get('/', listarHistoriales);
router.put('/:id', modificarHistorial);

module.exports = router;