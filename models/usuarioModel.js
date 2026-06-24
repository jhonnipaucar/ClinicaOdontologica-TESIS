// models/usuarioModel.js
const db = require('../config/db');

const crearUsuario = async (datos) => {
    const { nombre, apellido, email, password, rol } = datos;
    const query = `
        INSERT INTO usuarios (nombre, apellido, email, password, rol) 
        VALUES (?, ?, ?, ?, ?)
    `;
    // Nota: Más adelante, antes de lanzar la tesis, encriptaremos esta contraseña
    const [resultado] = await db.execute(query, [nombre, apellido, email, password, rol]);
    return resultado;
};

const obtenerUsuarios = async () => {
    // Solo traemos los datos públicos, omitimos el password por seguridad
    const query = 'SELECT id_usuario, nombre, apellido, email, rol FROM usuarios';
    const [filas] = await db.execute(query);
    return filas;
};

// 👉 NUEVAS FUNCIONES PARA USUARIOS
const actualizarUsuario = async (id, datos) => {
    const { nombre, apellido, email, rol } = datos;
    const query = `
        UPDATE usuarios 
        SET nombre = ?, apellido = ?, email = ?, rol = ? 
        WHERE id_usuario = ?
    `;
    const [resultado] = await db.execute(query, [nombre, apellido, email, rol, id]);
    return resultado;
};

const eliminarUsuario = async (id) => {
    const query = 'DELETE FROM usuarios WHERE id_usuario = ?';
    const [resultado] = await db.execute(query, [id]);
    return resultado;
};

// Actualiza tu export final
module.exports = { crearUsuario, obtenerUsuarios, actualizarUsuario, eliminarUsuario };