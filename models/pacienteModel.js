// models/pacienteModel.js
const db = require('../config/db');

const crearPaciente = async (datos, id_usuario, connection = db) => {
    // Usamos desestructuración con valores por defecto.
    const { 
        cedula, 
        nombre, 
        apellido, 
        fecha_nacimiento = null, 
        telefono = null, 
        email = null, 
        direccion = null 
    } = datos;

    // Añadimos id_usuario a la consulta SQL
    const query = `
        INSERT INTO pacientes (cedula, nombre, apellido, fecha_nacimiento, telefono, email, direccion, id_usuario) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    // Si viene la conexión de la transacción se ejecuta ahí, si no, usa el pool por defecto
    const [resultado] = await connection.execute(query, [cedula, nombre, apellido, fecha_nacimiento, telefono, email, direccion, id_usuario]);
    return resultado;
};

const obtenerPacientes = async () => {
    // 🌟 CAMBIO 1: Solo seleccionamos a los pacientes que tengan estado = true (activos)
    const query = 'SELECT * FROM pacientes WHERE estado = true';
    const [filas] = await db.execute(query);
    return filas;
};

const obtenerPacientesInactivos = async () => {
    const query = 'SELECT * FROM pacientes WHERE estado = false';
    const [filas] = await db.execute(query);
    return filas;
};

// No olvides exportarla al final del archivo:
// module.exports = { crearPaciente, obtenerPacientes, obtenerPacientesInactivos, actualizarPaciente, eliminarPaciente };

const actualizarPaciente = async (id, datos, connection = db) => {
    const { cedula, nombre, apellido, fecha_nacimiento, telefono, email, direccion } = datos;
    const query = `
        UPDATE pacientes 
        SET cedula = ?, nombre = ?, apellido = ?, fecha_nacimiento = ?, telefono = ?, email = ?, direccion = ? 
        WHERE id_paciente = ?
    `;
    const [resultado] = await connection.execute(query, [
        cedula, 
        nombre, 
        apellido, 
        fecha_nacimiento || null, 
        telefono || null, 
        email || null, 
        direccion || null, 
        id
    ]);
    return resultado;
};

const eliminarPaciente = async (id) => {
    // 🌟 CAMBIO 2: Reemplazamos el DELETE por un UPDATE (Borrado Lógico)
    const query = 'UPDATE pacientes SET estado = false WHERE id_paciente = ?';
    const [resultado] = await db.execute(query, [id]);
    return resultado;
};

const activarPaciente = async (id) => {
    const query = 'UPDATE pacientes SET estado = true WHERE id_paciente = ?';
    const [resultado] = await db.execute(query, [id]);
    return resultado;
};

const obtenerPacientePorIdUsuario = async (id_usuario) => {
    const query = 'SELECT * FROM pacientes WHERE id_usuario = ?';
    const [filas] = await db.execute(query, [id_usuario]);
    return filas[0] || null;
};

module.exports = { crearPaciente, obtenerPacientes, actualizarPaciente, eliminarPaciente, obtenerPacientesInactivos, activarPaciente, obtenerPacientePorIdUsuario };