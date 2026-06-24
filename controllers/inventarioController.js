const Inventario = require('../models/inventarioModel');

const registrarArticulo = async (req, res) => {
    try {
        const resultado = await Inventario.crearArticulo(req.body);
        res.status(201).json({ mensaje: '✅ Artículo registrado', id_articulo: resultado.insertId });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al registrar artículo' });
    }
};

const listarInventario = async (req, res) => {
    try {
        const inventario = await Inventario.obtenerInventario();
        res.status(200).json(inventario);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener inventario' });
    }
};

const modificarArticulo = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await Inventario.actualizarArticulo(id, req.body);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Artículo no encontrado' });
        res.status(200).json({ mensaje: '✅ Artículo actualizado' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al actualizar artículo' });
    }
};

const borrarArticulo = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await Inventario.eliminarArticulo(id);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Artículo no encontrado' });
        res.status(200).json({ mensaje: '✅ Artículo eliminado' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al eliminar artículo' });
    }
};

module.exports = { registrarArticulo, listarInventario, modificarArticulo, borrarArticulo };