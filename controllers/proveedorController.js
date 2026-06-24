const Proveedor = require('../models/proveedorModel');

const registrarProveedor = async (req, res) => {
    try {
        const resultado = await Proveedor.crearProveedor(req.body);
        res.status(201).json({ mensaje: '✅ Proveedor registrado', id_proveedor: resultado.insertId });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al registrar proveedor' });
    }
};

const listarProveedores = async (req, res) => {
    try {
        const proveedores = await Proveedor.obtenerProveedores();
        res.status(200).json(proveedores);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener proveedores' });
    }
};

const modificarProveedor = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await Proveedor.actualizarProveedor(id, req.body);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Proveedor no encontrado' });
        res.status(200).json({ mensaje: '✅ Proveedor actualizado' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al actualizar proveedor' });
    }
};

const borrarProveedor = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await Proveedor.eliminarProveedor(id);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Proveedor no encontrado' });
        res.status(200).json({ mensaje: '✅ Proveedor eliminado' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al eliminar proveedor' });
    }
};

module.exports = { registrarProveedor, listarProveedores, modificarProveedor, borrarProveedor };