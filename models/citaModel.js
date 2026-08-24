// models/citaModel.js
const db = require('../config/db');

// 👉 Busca si el doctor ya tiene cita a esa hora (excluyendo citas canceladas)
const validarDisponibilidadDoctor = async (id_usuario, fecha_hora, id_cita_excluir = null) => {
    let query = `
        SELECT * FROM citas 
        WHERE id_usuario = ? AND fecha_hora = ? AND estado != 'cancelada'
    `;
    const params = [id_usuario, fecha_hora];
    if (id_cita_excluir) {
        query += ` AND id_cita != ?`;
        params.push(id_cita_excluir);
    }
    const [filas] = await db.execute(query, params);
    return filas;
};

// 👉 NUEVA FUNCIÓN: Busca si el paciente ya tiene cita a esa hora (excluyendo citas canceladas)
const validarDisponibilidadPaciente = async (id_paciente, fecha_hora, id_cita_excluir = null) => {
    let query = `
        SELECT * FROM citas 
        WHERE id_paciente = ? AND fecha_hora = ? AND estado != 'cancelada'
    `;
    const params = [id_paciente, fecha_hora];
    if (id_cita_excluir) {
        query += ` AND id_cita != ?`;
        params.push(id_cita_excluir);
    }
    const [filas] = await db.execute(query, params);
    return filas;
};

// Mantener compatibilidad con la función anterior
const validarDisponibilidad = validarDisponibilidadDoctor;

const obtenerCitaPorId = async (id) => {
    const query = 'SELECT * FROM citas WHERE id_cita = ?';
    const [filas] = await db.execute(query, [id]);
    return filas[0] || null;
};

const agendarCita = async (datos) => {
    const { id_paciente, id_usuario, fecha_hora, motivo } = datos;
    const query = `
        INSERT INTO citas (id_paciente, id_usuario, fecha_hora, motivo, estado) 
        VALUES (?, ?, ?, ?, 'programada')
    `;
    const [resultado] = await db.execute(query, [id_paciente, id_usuario, fecha_hora, motivo]);
    return resultado;
};

const obtenerCitas = async () => {
    // Usamos JOIN para traer los nombres reales en lugar de solo los IDs
    const query = `
        SELECT c.id_cita, c.fecha_hora, c.motivo, c.estado, c.id_paciente, c.id_usuario,
               p.nombre AS paciente_nombre, p.apellido AS paciente_apellido, p.cedula AS paciente_cedula,
               u.nombre AS odontologo_nombre
        FROM citas c
        JOIN pacientes p ON c.id_paciente = p.id_paciente
        JOIN usuarios u ON c.id_usuario = u.id_usuario
        ORDER BY c.fecha_hora DESC
    `;
    const [filas] = await db.execute(query);
    return filas;
};

const actualizarCita = async (id, datos) => {
    const { fecha_hora, motivo, estado } = datos;
    const query = `
        UPDATE citas 
        SET fecha_hora = ?, motivo = ?, estado = ? 
        WHERE id_cita = ?
    `;
    const [resultado] = await db.execute(query, [fecha_hora, motivo, estado, id]);
    return resultado;
};

const eliminarCita = async (id) => {
    // Físicamente borramos la cita de la base de datos
    const query = 'DELETE FROM citas WHERE id_cita = ?';
    const [resultado] = await db.execute(query, [id]);
    return resultado;
};

const tieneCitasPendientesPaciente = async (id_paciente) => {
    const query = `
        SELECT COUNT(*) AS total 
        FROM citas 
        WHERE id_paciente = ? AND estado = 'programada'
    `;
    const [filas] = await db.execute(query, [id_paciente]);
    return filas[0].total > 0;
};

module.exports = { 
    validarDisponibilidadDoctor,
    validarDisponibilidadPaciente,
    validarDisponibilidad, 
    tieneCitasPendientesPaciente,
    obtenerCitaPorId,
    agendarCita, 
    obtenerCitas, 
    actualizarCita, 
    eliminarCita 
};