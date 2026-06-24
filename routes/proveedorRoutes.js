const express = require('express');
const router = express.Router();
const { registrarProveedor, listarProveedores, modificarProveedor, borrarProveedor } = require('../controllers/proveedorController');

router.post('/', registrarProveedor);
router.get('/', listarProveedores);
router.put('/:id', modificarProveedor);
router.delete('/:id', borrarProveedor);

module.exports = router;