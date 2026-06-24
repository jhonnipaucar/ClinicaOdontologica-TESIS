// controllers/historialController.js
const Historial = require('../models/historialModel');

const registrarHistorial = async (req, res) => {
    try {
        const resultado = await Historial.crearHistorial(req.body);
        res.status(201).json({
            mensaje: '✅ Historial clínico creado con éxito',
            id_historial: resultado.insertId
        });
    } catch (error) {
        console.error('Error al crear historial:', error);
        // Manejamos el error si intentan crear dos historiales para el mismo paciente (por el UNIQUE)
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ mensaje: '❌ Este paciente ya tiene un historial clínico' });
        }
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const listarHistoriales = async (req, res) => {
    try {
        const historiales = await Historial.obtenerHistoriales();
        res.status(200).json(historiales);
    } catch (error) {
        console.error('Error al obtener historiales:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const modificarHistorial = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await Historial.actualizarHistorial(id, req.body);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Historial no encontrado' });
        res.status(200).json({ mensaje: '✅ Historial clínico actualizado' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al actualizar historial' });
    }
};

module.exports = { registrarHistorial, listarHistoriales, modificarHistorial };