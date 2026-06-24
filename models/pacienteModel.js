// models/pacienteModel.js
const db = require('../config/db');

const crearPaciente = async (datos) => {
    const { cedula, nombre, apellido, fecha_nacimiento, telefono, email, direccion } = datos;
    const query = `
        INSERT INTO pacientes (cedula, nombre, apellido, fecha_nacimiento, telefono, email, direccion) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const [resultado] = await db.execute(query, [cedula, nombre, apellido, fecha_nacimiento, telefono, email, direccion]);
    return resultado;
};

const obtenerPacientes = async () => {
    const query = 'SELECT * FROM pacientes';
    const [filas] = await db.execute(query);
    return filas;
};

const actualizarPaciente = async (id, datos) => {
    const { nombre, apellido, telefono, email, direccion } = datos;
    const query = `
        UPDATE pacientes 
        SET nombre = ?, apellido = ?, telefono = ?, email = ?, direccion = ? 
        WHERE id_paciente = ?
    `;
    const [resultado] = await db.execute(query, [nombre, apellido, telefono, email, direccion, id]);
    return resultado;
};

const eliminarPaciente = async (id) => {
    const query = 'DELETE FROM pacientes WHERE id_paciente = ?';
    const [resultado] = await db.execute(query, [id]);
    return resultado;
};

// Un solo export al final con todas las funciones
module.exports = { crearPaciente, obtenerPacientes, actualizarPaciente, eliminarPaciente };