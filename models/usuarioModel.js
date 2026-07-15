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

// Añade esta función a tu usuarioModel.js
const obtenerUsuarioPorEmail = async (email) => {
    // Aquí sí traemos el password para poder compararlo en el controlador
    const query = 'SELECT * FROM usuarios WHERE email = ?';
    const [filas] = await db.execute(query, [email]);
    return filas[0]; // Retorna el usuario si existe, o undefined si no
};

const obtenerUsuarioPorId = async (id) => {
    const query = 'SELECT * FROM usuarios WHERE id_usuario = ?';
    const [filas] = await db.execute(query, [id]);
    return filas[0]; // Retorna solo un usuario
};

const cambiarClave = async (id, nuevaClave) => {
    const query = 'UPDATE usuarios SET password = ? WHERE id_usuario = ?';
    const [resultado] = await db.execute(query, [nuevaClave, id]);
    return resultado;
};

// Actualiza tu export final para incluirla
module.exports = { crearUsuario, obtenerUsuarios, actualizarUsuario, eliminarUsuario, obtenerUsuarioPorEmail, obtenerUsuarioPorId, cambiarClave };