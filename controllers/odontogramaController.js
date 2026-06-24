// controllers/odontogramaController.js
const Odontograma = require('../models/odontogramaModel');

const agregarDiente = async (req, res) => {
    try {
        const resultado = await Odontograma.registrarDiente(req.body);
        res.status(201).json({ 
            mensaje: '✅ Registro dental añadido', 
            id_odontograma: resultado.insertId 
        });
    } catch (error) {
        console.error('Error al registrar diente:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const listarOdontograma = async (req, res) => {
    try {
        // Extraemos el id_historial de la URL
        const { id_historial } = req.params;
        const dientes = await Odontograma.obtenerOdontogramaPorHistorial(id_historial);
        res.status(200).json(dientes);
    } catch (error) {
        console.error('Error al obtener odontograma:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const modificarDiente = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await Odontograma.actualizarDiente(id, req.body);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Registro dental no encontrado' });
        res.status(200).json({ mensaje: '✅ Estado del diente actualizado' });
    } catch (error) {
        console.error('Error al actualizar diente:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

module.exports = { agregarDiente, listarOdontograma, modificarDiente };