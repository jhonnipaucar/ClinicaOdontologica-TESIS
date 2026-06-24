// controllers/pacienteController.js
const Paciente = require('../models/pacienteModel');

const registrarPaciente = async (req, res) => {
    try {
        const resultado = await Paciente.crearPaciente(req.body);
        res.status(201).json({
            mensaje: '✅ Paciente registrado con éxito',
            id_paciente: resultado.insertId
        });
    } catch (error) {
        console.error('Error al registrar paciente:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ mensaje: '❌ La cédula ya está registrada en el sistema' });
        }
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const listarPacientes = async (req, res) => {
    try {
        const pacientes = await Paciente.obtenerPacientes();
        res.status(200).json(pacientes);
    } catch (error) {
        console.error('Error al obtener pacientes:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const modificarPaciente = async (req, res) => {
    try {
        const { id } = req.params; 
        const resultado = await Paciente.actualizarPaciente(id, req.body);
        
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Paciente no encontrado' });
        }
        res.status(200).json({ mensaje: '✅ Datos del paciente actualizados' });
    } catch (error) {
        console.error('Error al actualizar paciente:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const borrarPaciente = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await Paciente.eliminarPaciente(id);
        
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Paciente no encontrado' });
        }
        res.status(200).json({ mensaje: '✅ Paciente eliminado correctamente' });
    } catch (error) {
        console.error('Error al eliminar paciente:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

// Un solo export al final con todas las funciones
module.exports = { registrarPaciente, listarPacientes, modificarPaciente, borrarPaciente };