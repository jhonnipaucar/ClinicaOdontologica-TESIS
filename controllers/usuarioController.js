// controllers/usuarioController.js
const Usuario = require('../models/usuarioModel');

const registrarUsuario = async (req, res) => {
    try {
        const resultado = await Usuario.crearUsuario(req.body);
        res.status(201).json({
            mensaje: '✅ Usuario registrado con éxito',
            id_usuario: resultado.insertId
        });
    } catch (error) {
        console.error('Error al registrar usuario:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ mensaje: '❌ El email ya está registrado' });
        }
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

const listarUsuarios = async (req, res) => {
    try {
        const usuarios = await Usuario.obtenerUsuarios();
        res.status(200).json(usuarios);
    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};

// 👉 NUEVAS FUNCIONES DEL CONTROLADOR
const modificarUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await Usuario.actualizarUsuario(id, req.body);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        res.status(200).json({ mensaje: '✅ Usuario actualizado' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al actualizar usuario' });
    }
};

const borrarUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await Usuario.eliminarUsuario(id);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        res.status(200).json({ mensaje: '✅ Usuario eliminado' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al eliminar usuario' });
    }
};

// Actualiza tu export final
module.exports = { registrarUsuario, listarUsuarios, modificarUsuario, borrarUsuario };