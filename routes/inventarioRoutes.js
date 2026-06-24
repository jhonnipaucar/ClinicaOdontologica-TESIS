const express = require('express');
const router = express.Router();
const { registrarArticulo, listarInventario, modificarArticulo, borrarArticulo } = require('../controllers/inventarioController');

router.post('/', registrarArticulo);
router.get('/', listarInventario);
router.put('/:id', modificarArticulo);
router.delete('/:id', borrarArticulo);

module.exports = router;